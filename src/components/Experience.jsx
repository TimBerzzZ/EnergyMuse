"use client";

import { Fragment, useCallback, useEffect, useRef, useState } from "react";
import { mansionOf, mingGua, PALACES } from "../lib/data";
import { assetUrl } from "../lib/config";
import { birthGua } from "../lib/birth";
import AlignedText from "./AlignedText";
import CoverSky from "./CoverSky";
import Practice from "./Practice";
import RoomCompass from "./RoomCompass";
import StarChart from "./StarChart";
import { compassNames } from "./canvas/compass";

const fields = [
  { name: "year", label: "年", pattern: "[0-9]{4}", maxLength: 4, placeholder: "2002", autoComplete: "bday-year" },
  { name: "month", label: "月", pattern: "[0-9]{1,2}", maxLength: 2, placeholder: "09", autoComplete: "bday-month" },
  { name: "day", label: "日", pattern: "[0-9]{1,2}", maxLength: 2, placeholder: "17", autoComplete: "bday-day" },
];
const menus = [
  { page: "cover", icon: "nav-home", name: "首页" },
  { page: "stars", icon: "nav-stars", name: "星宿" },
  { page: "plan", icon: "nav-direction", name: "居所" },
  { page: "practice", icon: "nav-plan", name: "修方" },
];

export default function Experience() {
  const [navigation, setNavigation] = useState({ page: "cover", focusYear: false });
  const page = navigation.page;
  const [dateInput, setDateInput] = useState({ year: "", month: "", day: "" });
  const [sex, setSex] = useState("female");
  const [dateError, setDateError] = useState(null);
  const [result, setResult] = useState(null);
  const [selectedBearing, setSelectedBearing] = useState(0);
  const [artworkVersion, setArtworkVersion] = useState(0);
  const [keyboardOpen, setKeyboardOpen] = useState(false);
  const dateRefs = useRef([]);
  const resultRef = useRef(null);
  const artworkRef = useRef(null);
  const firstNavigation = useRef(true);

  const navigate = useCallback((nextPage, focusYear = false) => {
    setNavigation({ page: nextPage, focusYear });
  }, []);

  useEffect(() => {
    if (window.location.hash === "#plan") navigate("plan");
  }, [navigate]);

  useEffect(() => {
    if (firstNavigation.current) {
      firstNavigation.current = false;
      return;
    }
    document.getElementById(page)?.querySelector("h1")?.focus({ preventScroll: true });
    window.scrollTo(0, 0);
    if (navigation.focusYear) dateRefs.current[0]?.focus();
  }, [navigation, page]);

  useEffect(() => {
    if (!result) return;
    resultRef.current?.focus({ preventScroll: true });
    resultRef.current?.scrollIntoView({ block: "start" });
  }, [result]);

  useEffect(() => {
    const viewport = window.visualViewport;
    let restingWidth = document.documentElement.clientWidth;
    let restingHeight = document.documentElement.clientHeight;
    let open = false;
    let current = true;
    function updateKeyboard() {
      if (!current) return;
      const width = document.documentElement.clientWidth;
      const height = document.documentElement.clientHeight;
      const visibleHeight = viewport ? viewport.height * viewport.scale : height;
      if (width !== restingWidth) {
        restingWidth = width;
        restingHeight = height;
      }
      restingHeight = Math.max(restingHeight, height, visibleHeight);
      const editing = dateRefs.current.includes(document.activeElement);
      open = (editing || open) && restingHeight - visibleHeight > 120;
      setKeyboardOpen(open);
    }
    const blur = () => requestAnimationFrame(updateKeyboard);
    document.addEventListener("focusin", updateKeyboard);
    document.addEventListener("focusout", blur);
    window.addEventListener("resize", updateKeyboard);
    viewport?.addEventListener("resize", updateKeyboard);
    return () => {
      current = false;
      document.removeEventListener("focusin", updateKeyboard);
      document.removeEventListener("focusout", blur);
      window.removeEventListener("resize", updateKeyboard);
      viewport?.removeEventListener("resize", updateKeyboard);
    };
  }, []);

  function showError(index, message) {
    setDateError({ field: fields[index].name, message });
    dateRefs.current[index]?.focus();
  }

  function submitDate(event) {
    event.preventDefault();
    const [year, month, day] = fields.map(field => Number(dateInput[field.name]));
    const now = new Date();
    const currentYear = now.getFullYear();
    if (!dateRefs.current[0].validity.valid || year < 1900 || year > currentYear) {
      return showError(0, "请输入 1900 至 " + currentYear + " 之间的四位年份。");
    }
    if (!dateRefs.current[1].validity.valid || month < 1 || month > 12) {
      return showError(1, "月份请输入 1 至 12。");
    }
    const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
    if (!dateRefs.current[2].validity.valid || day < 1 || day > lastDay) {
      return showError(2, "这个月的日期请输入 1 至 " + lastDay + "。");
    }
    if (Date.UTC(year, month - 1, day) > Date.UTC(currentYear, now.getMonth(), now.getDate())) {
      return showError(2, "出生日期不能晚于今天。");
    }
    const date = [year, month, day].map(part => String(part).padStart(2, "0")).join("-");
    const mansion = mansionOf(year, month, day);
    const palace = PALACES[mansion.palace];
    const male = sex === "male";
    setDateError(null);
    setResult({
      date, mansion, palace,
      gua: mingGua(year, !male),
      chartGua: birthGua(date, male),
      guardian: { name: mansion.n, symbol: palace.name, direction: palace.dir, kw: mansion.kw, motto: mansion.motto },
    });
  }

  const submittedDate = result?.date || "";
  const submittedGua = result?.gua;
  const guardian = result?.guardian;
  const mansion = result?.mansion;
  const palace = result?.palace;
  const [origin, reflection = ""] = (mansion?.legend ?? "").split("<em>");
  const menuPage = page === "star-chart" ? "stars" : page;

  return <>
    <main>
      <CoverSky active={page === "cover"} />
      <header className="cover-brand">
        <div><p className="cover-brand-name">养元小筑</p><p className="cover-brand-subtitle"><span className="inline-number">ENERGY MUSE</span> · 能量空间</p></div>
        <button type="button" data-open-page="practice" onClick={() => navigate("practice")}>以器入道</button>
      </header>
      <section id="cover" aria-labelledby="cover-title" hidden={page !== "cover"}>
        <div className="cover-copy">
          <h1 id="cover-title" tabIndex={-1}>你的生辰<br />落在一颗星上<br /><span>你的房间也是</span></h1>
          <p className="cover-intro">循生辰识星宿&nbsp;·&nbsp;依四象观居所&nbsp;·&nbsp;修方以应四时</p>
          <div className="cover-actions">
            <button type="button" data-date-entry id="open-scroll" aria-haspopup="dialog" onClick={() => navigate("stars", true)}>测我的能量方位</button>
            <button type="button" className="cover-compass" data-open-page="plan" onClick={() => navigate("plan")}>直接看户型罗盘</button>
          </div>
        </div>
      </section>
      <section id="stars" className="feature-page experience-page" aria-labelledby="stars-title" hidden={page !== "stars"}>
        <h1 id="stars-title" tabIndex={-1}>循生辰识星宿</h1>
        <p>输入生日，寻找你的星空坐标。</p>
        <form id="date-form" className="birth-panel" noValidate onSubmit={submitDate}>
          <h2 id="date-title">公历出生日期</h2>
          <div className="date-columns">
            {fields.map((field, index) => <label key={field.name}>{field.label}<input id={field.name} ref={element => { dateRefs.current[index] = element; }} type="text" inputMode="numeric" pattern={field.pattern} maxLength={field.maxLength} placeholder={field.placeholder} autoComplete={field.autoComplete} aria-describedby="date-error" aria-invalid={dateError?.field === field.name ? "true" : undefined} required value={dateInput[field.name]} onChange={event => { setDateInput(value => ({ ...value, [field.name]: event.target.value })); setDateError(null); }} /></label>)}
          </div>
          <fieldset className="birth-sex">
            <legend>性别</legend>
            <div className="birth-sex-options">
              <label><input type="radio" name="birth-sex" value="female" checked={sex === "female"} onChange={() => setSex("female")} /><span>女</span></label>
              <label><input type="radio" name="birth-sex" value="male" checked={sex === "male"} onChange={() => setSex("male")} /><span>男</span></label>
            </div>
          </fieldset>
          <p id="date-error" role="alert" hidden={!dateError}><AlignedText>{dateError?.message}</AlignedText></p>
          <div className="date-actions"><button type="submit" className="star-primary">揭晓我的星宿</button></div>
        </form>
        <p className="birth-note">※ 测算依据：古人将星空划为二十八宿，每天对应一颗星宿。你出生当天的星宿，在传统文化中对应着特定的四象方位（青龙、白虎、朱雀、玄武）。本结果仅供传统文化交流与娱乐参考。</p>
        <article id="star-result" ref={resultRef} className="star-result" aria-labelledby="guardian" tabIndex={-1} hidden={!result}>
          <img id="star-visual" ref={artworkRef} src={palace ? assetUrl(palace.img) : undefined} alt={palace ? palace.name + "壁画风插图" : ""} onLoad={() => setArtworkVersion(value => value + 1)} onError={() => setArtworkVersion(value => value + 1)} />
          <div className="star-result-copy">
            <div className="star-name-row"><h2 id="guardian">{mansion?.n}</h2><span className="star-traits" id="star-traits">{mansion ? mansion.yaoxing + "曜 · " + mansion.beast : ""}</span></div>
            <p className="star-meta"><strong id="star-symbol">{palace?.name}</strong><span className="star-date"><time id="star-date" dateTime={submittedDate}>{result && submittedDate.split("-").map((part, index) => <Fragment key={index}>{index > 0 ? " " : ""}<span className="inline-number">{Number(part)}</span>{" " + ["年", "月", "日"][index]}</Fragment>)}</time> · 值日星宿</span></p>
            <div className="star-result-actions">
              <button type="button" className="star-primary" data-open-page="plan" onClick={() => navigate("plan")}>查看居所罗盘</button>
              <button type="button" className="star-primary" data-open-page="star-chart" onClick={() => navigate("star-chart")}>生成养元画笺</button>
            </div>
          </div>
        </article>
        <div id="star-reading" className="star-reading" hidden={!result}>
          <article className="story" aria-labelledby="bond-title"><h2 id="bond-title">星宿渊源</h2><p id="bond-text">{mansion?.intro ?? origin}</p><p id="bond-reflection">{mansion?.insight ?? reflection.replace("</em>", "")}</p></article>
          <article className="story" aria-labelledby="direction-title">
            <h2 id="direction-title">守护方位</h2>
            <figure className="guardian-diagram">
              <div className="guardian-wheel" aria-hidden="true">
                {compassNames.map(direction => <span key={direction} className={["guardian-point", guardian?.direction === direction && "is-guardian", submittedGua?.goodDirs.includes(direction) && "is-layout"].filter(Boolean).join(" ")} data-bearing={direction}>{direction}</span>)}
                <span className="guardian-center">◈</span>
              </div>
              <figcaption>
                <div className="guardian-caption"><h3><span className="direction-key direction-key-filled" aria-hidden="true" /><span id="guardian-symbol">{palace ? "星宿守护方位 · " + palace.name : ""}</span></h3><p id="direction-guide">{palace?.tip}</p></div>
                <div className="guardian-caption"><h3><span className="direction-key direction-key-ring" aria-hidden="true" />空间布局建议</h3><p id="guardian-layout-guide">{submittedGua ? "结合你的方位特质，床与书桌的朝向可优先考虑" + submittedGua.goodDirs.join("、") + "这四个方向。" : ""}</p></div>
              </figcaption>
            </figure>
            <div className="feature-options"><button type="button" className="star-primary" id="open-guardian-plan" aria-controls="plan" onClick={() => { setSelectedBearing(compassNames.indexOf(guardian.direction)); navigate("plan"); }}>把方位放进居所</button></div>
          </article>
        </div>
      </section>
      <RoomCompass active={page === "plan"} guardian={guardian} goodDirs={submittedGua?.goodDirs} selectedBearing={selectedBearing} onBearingChange={setSelectedBearing} />
      <Practice active={page === "practice"} birthDate={submittedDate || ""} goodDirs={submittedGua?.goodDirs || []} />
      <StarChart active={page === "star-chart"} result={result} artworkRef={artworkRef} artworkVersion={artworkVersion} />
    </main>
    <nav className={"bottom-nav" + (keyboardOpen ? " date-keyboard-open" : "")} aria-label="主导航">
      {menus.map(menu => <button type="button" key={menu.page} data-page={menu.page} aria-controls={menu.page} aria-current={menuPage === menu.page ? "page" : undefined} onClick={() => navigate(menu.page)}><span className={"nav-icon " + menu.icon} aria-hidden="true" />{menu.name}</button>)}
    </nav>
  </>;
}
