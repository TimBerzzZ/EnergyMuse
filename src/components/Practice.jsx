"use client";

import { useEffect, useState } from "react";
import AlignedText from "./AlignedText";
import {
  REMEDIES, PRODUCTS, PROD_FILTERS, STAR_LABEL,
  luckyDays, zodiacOf, monthStar,
} from "../lib/data";

const practiceTabs = [
  { id: "wishes", name: "四种心愿" },
  { id: "dates", name: "入户吉日" },
  { id: "objects", name: "能量摆件" },
];

function upcomingMonths() {
  const now = new Date();
  return Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() + index, 1);
    return { year: date.getFullYear(), month: date.getMonth() + 1 };
  });
}

// The original editorial copy contains only bold emphasis. Keep it semantic
// while sharing the site's Latin and numeral alignment.
function MuseCopy({ children }) {
  return String(children).split(/(<b>.*?<\/b>)/g).map((part, index) =>
    part.startsWith("<b>")
      ? <b key={index}><AlignedText>{part.slice(3, -4)}</AlignedText></b>
      : <AlignedText key={index}>{part}</AlignedText>
  );
}

export default function Practice({ active, birthDate = "", goodDirs = [] }) {
  const [tab, setTab] = useState("wishes");
  const [wishIndex, setWishIndex] = useState(0);
  const [filter, setFilter] = useState("all");
  const [months, setMonths] = useState([]);
  const [monthIndex, setMonthIndex] = useState(0);

  // Establish the visitor's local calendar after hydration, avoiding a server
  // timezone changing the six month labels on first paint.
  useEffect(() => { setMonths(upcomingMonths()); }, []);

  const remedy = REMEDIES[wishIndex];
  const selectedMonth = months[monthIndex];
  const birthYear = birthDate ? Number(birthDate.slice(0, 4)) : null;
  const userZhi = birthYear ? zodiacOf(birthYear) : null;
  const days = selectedMonth
    ? luckyDays(selectedMonth.year, selectedMonth.month, userZhi)
    : [];
  const goodDays = days.filter(day => day.rank === "best" || day.rank === "good");
  const bestCount = goodDays.filter(day => day.rank === "best").length;
  const plainCount = days.filter(day => day.rank === "plain").length;
  const avoidCount = days.length - goodDays.length - plainCount;
  const monthStarName = selectedMonth
    ? STAR_LABEL[monthStar(selectedMonth.year, selectedMonth.month)]
    : "";
  const products = PRODUCTS.filter(product => filter === "all" || product.for.includes(filter));
  const guaTip = goodDirs.length
    ? `你的命卦吉方：${goodDirs.join("、")}——与下方方位叠合使用更准。`
    : "完成第一幕生辰测算后，此处会叠加你的命卦吉方。";

  function moveWishFocus(event) {
    const keys = ["ArrowLeft", "ArrowRight", "Home", "End"];
    if (!keys.includes(event.key)) return;
    event.preventDefault();
    const next = event.key === "Home" ? 0
      : event.key === "End" ? REMEDIES.length - 1
      : (wishIndex + (event.key === "ArrowRight" ? 1 : -1) + REMEDIES.length) % REMEDIES.length;
    setWishIndex(next);
    event.currentTarget.querySelectorAll('[role="tab"]')[next]?.focus();
  }

  return (
    <section id="practice" className="feature-page experience-page" hidden={!active} aria-labelledby="practice-title">
      <h1 id="practice-title" tabIndex={-1}>修方以应四时</h1>
      <div className="feature-options" id="practice-options" role="group" aria-label="修方内容">
        {practiceTabs.map(item => (
          <button key={item.id} type="button" data-practice={item.id} aria-controls={item.id}
            aria-pressed={tab === item.id} onClick={() => setTab(item.id)}>{item.name}</button>
        ))}
      </div>

      <article id="wishes" className="legacy-practice-block" aria-labelledby="wishes-title" hidden={tab !== "wishes"}>
        <div className="legacy-act-head">
          <span className="legacy-act-no">第三幕</span>
          <h2 className="legacy-act-title" id="wishes-title">四种心愿，各修一方</h2>
        </div>
        <p className="legacy-act-desc">《阳宅大成》说「吉凶悔吝生乎动」——煞方不犯不生殃，福地不修不召祥。不求大改，只动一处：移一件家具、添一件器物、换一个朝向。</p>
        <div className="legacy-remedy-tabs" role="tablist" aria-label="选择心愿" onKeyDown={moveWishFocus}>
          {REMEDIES.map((item, index) => (
            <button key={item.id} className="legacy-remedy-tab" type="button" role="tab"
              id={`legacy-wish-${item.id}`} aria-controls="legacy-remedy-panel" aria-selected={wishIndex === index}
              tabIndex={wishIndex === index ? 0 : -1} onClick={() => setWishIndex(index)}>
              {item.name}{" "}<span className="legacy-remedy-sub">{item.sub.split(" ")[0]}</span>
            </button>
          ))}
        </div>
        <div className="legacy-remedy-panel" id="legacy-remedy-panel" role="tabpanel"
          aria-labelledby={`legacy-wish-${remedy.id}`} tabIndex={0}>
          <div className="legacy-remedy-target">
            <span className="legacy-dir">{remedy.dir}</span>
            <span className="legacy-why"><AlignedText>{`${remedy.palaceName}｜${remedy.why}`}</AlignedText><br />
              <span aria-live="polite" aria-atomic="true">{guaTip}</span>
            </span>
          </div>
          <div className="legacy-moves" key={remedy.id}>
            {remedy.moves.map((move, index) => (
              <div className="legacy-move" key={move.t}>
                <span className="legacy-move-no" aria-hidden="true">{["一", "二", "三"][index]}</span>
                <div><h3><AlignedText>{move.t}</AlignedText></h3><p><AlignedText>{move.d}</AlignedText></p></div>
              </div>
            ))}
          </div>
          <div className="legacy-muse-box">
            <span className="legacy-muse-tag"><AlignedText>URBAN MUSE · 以器入道</AlignedText></span>
            <p><MuseCopy>{remedy.muse}</MuseCopy></p>
          </div>
        </div>
      </article>

      <article id="dates" className="legacy-practice-block" aria-labelledby="dates-title" hidden={tab !== "dates"}>
        <div className="legacy-act-head">
          <span className="legacy-act-no">第四幕</span>
          <h2 className="legacy-act-title" id="dates-title">入户吉日</h2>
        </div>
        <p className="legacy-act-desc">搬家、入住、第一次在新家过夜，都算「入户」。挑一个建除相宜、不犯岁破月破、不冲你生肖的日子，给新生活一个郑重其事的开头。</p>
        <div className="legacy-plan-picker legacy-month-picker" id="month-options" role="group" aria-label="选择计划入户的月份">
          {months.map((month, index) => (
            <button className="legacy-plan-chip" key={`${month.year}-${month.month}`} type="button"
              aria-pressed={monthIndex === index} onClick={() => setMonthIndex(index)}>
              <AlignedText>{`${month.year} 年 ${month.month} 月`}</AlignedText>
            </button>
          ))}
        </div>
        <div className="legacy-day-panel" aria-live="polite" aria-atomic="true" aria-busy={!selectedMonth}>
          {selectedMonth && <>
            <p className="legacy-day-summary">
              <AlignedText>{`${selectedMonth.year} 年 ${selectedMonth.month} 月 · 月星${monthStarName}入中｜`}</AlignedText>
              <b><AlignedText>{`${goodDays.length} 个吉日`}</AlignedText></b>
              <AlignedText>{`（上吉 ${bestCount} 天）${userZhi ? `，已避太岁、月破与冲你属${userZhi}之日` : "，已避太岁与月破；输入生辰可再避本命冲日"}。${plainCount ? `另有 ${plainCount} 个平日可从简。` : ""}${avoidCount ? `${avoidCount} 天犯冲破已隐去。` : ""}`}</AlignedText>
            </p>
            <div className="legacy-day-strip">
              {goodDays.length ? goodDays.map(day => (
                <div className={`legacy-day-cell legacy-rank-${day.rank}`} key={`${selectedMonth.year}-${selectedMonth.month}-${day.d}`}>
                  <span className="legacy-visually-hidden">{day.rank === "best" ? "上吉" : "吉"} · </span>
                  <div className="legacy-day-number"><AlignedText>{`${day.d}日`}</AlignedText></div>
                  <div className="legacy-day-weekday">周{day.weekday}</div>
                  <div className="legacy-day-ganzhi">{day.gz}</div>
                  <span className="legacy-day-duty">{day.jc}日</span>
                </div>
              )) : <p className="legacy-day-summary">本月无吉日，换个相邻月份看看。</p>}
            </div>
          </>}
        </div>
        <p className="legacy-hint legacy-calendar-hint">月建近似节气月，节气交界日建议前后各让一日。</p>
      </article>

      <article id="objects" className="legacy-practice-block" aria-labelledby="objects-title" hidden={tab !== "objects"}>
        <div className="legacy-act-head">
          <span className="legacy-act-no">第五幕</span>
          <h2 className="legacy-act-title" id="objects-title">能量摆件</h2>
        </div>
        <p className="legacy-act-desc"><AlignedText>修方落到器物语言：屏以培遮、水以引财、灯以补阳、香以净气。按你的心愿挑一件、摆对地方，就是最小的一次修方。Urban Muse 门店均有实物可看可试。</AlignedText></p>
        <div className="legacy-plan-picker legacy-product-picker" id="object-options" role="group" aria-label="按心愿筛选摆件">
          {PROD_FILTERS.map(item => (
            <button className="legacy-plan-chip" key={item.id} type="button" aria-pressed={filter === item.id}
              onClick={() => setFilter(item.id)}>{item.name}</button>
          ))}
        </div>
        <div className="legacy-prod-grid" id="object-list">
          {products.map(product => (
            <article className="legacy-prod" key={product.name}>
              <span className={`legacy-xing legacy-xing-${product.xing}`}>{product.xingName}之形</span>
              <h3>{product.name}</h3>
              <p className="legacy-prod-use">{product.use}</p>
              <p className="legacy-prod-put">{product.put}</p>
              <div className="legacy-for-tags">{product.forName.map(name => <span key={name}>{name}</span>)}</div>
            </article>
          ))}
        </div>
        <p className="legacy-hint legacy-store-hint"><AlignedText>Urban Muse 能量家居 · 深圳湾万象城店 / 平安金融中心店 · 到店可报「养元小筑」，按你的户型与命卦现场搭配。</AlignedText></p>
      </article>
    </section>
  );
}
