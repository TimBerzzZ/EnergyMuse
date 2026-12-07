"use client";

import { useEffect, useRef, useState } from "react";
import { PLANS, STAR_LABEL, YEAR, palaceReading, qiOf } from "../lib/data";
import { recognitionApiUrl } from "../lib/config";
import { normalize360 } from "../lib/device-heading.js";
import AlignedText from "./AlignedText";
import useDeviceHeading from "./useDeviceHeading";
import { compassNames, compassSectors, drawRoomCompass, roomZoneColors, sectorIndex, yearAvoidance, yearStars } from "./canvas/compass";

const mountainNames = [..."子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬"];
const branchDirection = branch => compassNames[sectorIndex(mountainNames.indexOf(branch) * 15, 8)];
const centerQi = qiOf(yearStars.中, yearStars.中);
const zoneLabels = ["high", "low"].map(zone => compassSectors.filter(sector => sector.zone === zone)
  .sort((a, b) => a.star - b.star).map(({ star, qi }) => `${STAR_LABEL[star]}（${qi.qi}）`).join("、"));

export default function RoomCompass({ active, guardian, goodDirs, selectedBearing, onBearingChange }) {
  const canvasRef = useRef(null);
  const inputRef = useRef(null);
  const northRef = useRef(null);
  const requestRef = useRef(null);
  const uploadedRef = useRef(null);
  const [roomPreset, setRoomPreset] = useState(PLANS[0]);
  const [confirmedNorth, updateRoomNorth] = useState(null);
  const northOffset = confirmedNorth ?? 0;
  const [referencePoint, setReferencePoint] = useState(null);
  const { measuring, heading, headingForReference, declination, setDeclination, message, toggleMeasurement, stopDeviceHeading } =
    useDeviceHeading(active);
  // The live dial is a preview. A tap uses the fixed plan coordinates to confirm north.
  const displayedNorthOffset = heading?.northOffset ?? northOffset;
  const [uploadedRoom, setUploadedRoom] = useState(null);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  useEffect(() => () => {
    requestRef.current?.abort();
    requestRef.current = null;
    uploadedRef.current?.image.close();
    uploadedRef.current = null;
  }, []);

  // Leaving the page cancels pending work while retaining an already accepted plan.
  useEffect(() => {
    if (!active && requestRef.current) {
      requestRef.current.abort();
      requestRef.current = null;
      setStatus("");
    }
  }, [active]);

  useEffect(() => {
    let current = true;
    const paint = () => {
      if (current && canvasRef.current && uploadedRoom === uploadedRef.current) drawRoomCompass(canvasRef.current, {
        selected: selectedBearing,
        northOffset: displayedNorthOffset,
        roomPreset,
        uploadedRoom,
        guardianDirection: guardian?.direction,
        referencePoints: referencePoint ? [referencePoint] : undefined,
      });
    };
    paint();
    document.fonts.ready.then(paint);
    return () => { current = false; };
  }, [selectedBearing, displayedNorthOffset, roomPreset, uploadedRoom, guardian, referencePoint]);

  function replaceUploadedRoom(next) {
    uploadedRef.current?.image.close();
    uploadedRef.current = next;
    setUploadedRoom(next);
    updateRoomNorth(null);
    setReferencePoint(null);
    stopDeviceHeading();
  }

  function choosePreset(plan) {
    requestRef.current?.abort();
    requestRef.current = null;
    replaceUploadedRoom(null);
    setRoomPreset(plan);
    setStatus("");
    setError("");
  }

  async function uploadPlan(event) {
    const file = event.target.files[0];
    event.target.value = "";
    if (!file) return;
    requestRef.current?.abort();
    const request = new AbortController();
    requestRef.current = request;
    setError("");
    setStatus("正在识别户型和太极点…");
    let image;
    try {
      image = await createImageBitmap(file, { imageOrientation: "from-image" });
      if (requestRef.current !== request) return;
      const response = await fetch(recognitionApiUrl, { method: "POST", body: file, signal: request.signal });
      const result = await response.json();
      if (!response.ok) throw new Error(result.error || "户型识别未完成。");
      if (requestRef.current !== request) return;
      const { point, outline } = result;
      if (![point?.x, point?.y].every(value => Number.isFinite(value) && value >= 0 && value <= 1) ||
          !Array.isArray(outline) || outline.length < 3 ||
          outline.some(vertex => !Array.isArray(vertex) || vertex.length !== 2 || !vertex.every(Number.isFinite))) {
        throw new Error("户型识别结果缺少有效坐标。");
      }
      replaceUploadedRoom({ image, point, outline, name: file.name });
      image = undefined;
      setStatus("已在罗盘中标出户型和太极点。");
    } catch (caught) {
      if (requestRef.current !== request) return;
      setStatus("");
      setError(caught instanceof SyntaxError ? "识别服务未返回有效结果。" :
        (caught.message || "无法读取户型图，请重新选择。"));
    } finally {
      image?.close();
      if (requestRef.current === request) requestRef.current = null;
    }
  }

  function selectSector(event) {
    const canvas = canvasRef.current;
    const box = canvas.getBoundingClientRect();
    const dx = (event.clientX - box.left) / box.width * canvas.width - canvas.width / 2;
    const dy = (event.clientY - box.top) / box.height * canvas.height - canvas.height / 2;
    const distance = Math.hypot(dx, dy);
    const bearing = Math.atan2(dx, -dy) * 180 / Math.PI;
    if (measuring) {
      if (!heading || distance < 16 || distance > canvas.width * .46) return;
      // The tapped point represents the same direction as the phone at the time of the tap.
      const calibration = headingForReference(normalize360(bearing));
      setReferencePoint({ x: dx, y: dy });
      updateRoomNorth(calibration.northOffset);
      stopDeviceHeading("已按正前方的位置校准，北向已锁定。");
      return;
    }
    if (distance < 16 || distance > canvas.width * .46 * .78) return;
    // Convert the screen bearing back into the rotated dial's coordinates.
    onBearingChange(sectorIndex(normalize360(bearing - northOffset), 8));
  }

  const direction = compassNames[selectedBearing];
  const { palace, star, qi } = compassSectors[selectedBearing];
  const reading = palaceReading(palace, star, qi, guardian?.direction === direction, goodDirs?.includes(direction));

  return <section id="plan" className="feature-page experience-page" aria-labelledby="plan-title" hidden={!active}>
    <h1 id="plan-title" tabIndex={-1}>依四象观居所</h1>
    <p>结合2026流年方位与你的户型格局，测算具体的空间布局建议。选一个最接近你住所的格局，或上传自己的户型图。</p>
    <div className="feature-options compass-options" id="room-options" role="group" aria-label="选择户型">
      {PLANS.map(plan => <button type="button" key={plan.id} data-preset={plan.id}
        aria-pressed={!uploadedRoom && roomPreset.id === plan.id} onClick={() => choosePreset(plan)}><AlignedText>{plan.name}</AlignedText></button>)}
      <button type="button" id="choose-plan" aria-pressed={Boolean(uploadedRoom)} aria-describedby="plan-privacy" onClick={() => inputRef.current.click()}>＋ 上传户型图</button>
    </div>
    <input id="plan-file" ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={uploadPlan} />
    <p className="hint" id="plan-privacy">支持 <span className="inline-number">PNG</span>、<span className="inline-number">JPG</span>、<span className="inline-number">WebP</span>。图片将发送至识别服务处理。</p>
    <p id="plan-status" role="status" hidden={!status}>{status}</p>
    <p id="plan-error" role="alert" hidden={!error}>{error}</p>
    <div className="compass-layout">
      <div className="compass-visual">
        <figure className="compass-stage">
          {measuring && <p className="compass-pick-hint" role="status">{heading ? "保持手机朝向，点出图上正前方的位置，即可锁定北向。" : "请平放手机，等朝向读数出现后再点图。"}</p>}
          <canvas id="room-compass" ref={canvasRef} width="640" height="640" className={measuring && heading ? "compass-picking" : undefined} role="img" aria-label="户型八方及二十四山罗盘" onClick={selectSector} />
          <figcaption id="plan-name" hidden={!uploadedRoom}>{uploadedRoom?.name}</figcaption>
        </figure>
        <p className="compass-legend">
          <span><i aria-hidden="true" style={{ backgroundColor: roomZoneColors.high }} />高能区</span>
          <span><i aria-hidden="true" style={{ backgroundColor: roomZoneColors.low }} />低能区</span>
          <span><i aria-hidden="true" className="compass-selected" />当前选中</span>
          <span id="compass-guardian" hidden={!guardian}><i aria-hidden="true" className="compass-guardian" />星宿守护方向</span>
        </p>
      </div>
      <div className="compass-column">
        <div className="north-panel">
          <div className="north-header">
            <label className="north-control" htmlFor="north-offset">校准北向 <output id="north-value" className="inline-number" htmlFor="north-offset">{northOffset}°</output></label>
            <div className="north-actions">
              <button id="measure-heading" type="button" aria-controls="room-compass device-heading device-heading-settings" aria-describedby="device-heading-help" aria-pressed={measuring} onClick={() => {
                toggleMeasurement();
                if (!measuring) canvasRef.current.scrollIntoView({ block: "nearest" });
              }}>{measuring ? "取消测量" : "校准"}</button>
              <button id="north-reset" type="button" disabled={!measuring && confirmedNorth === null} onClick={() => { stopDeviceHeading(); updateRoomNorth(null); northRef.current.focus(); }}>重置北向</button>
            </div>
          </div>
          <input id="north-offset" ref={northRef} type="range" min="-180" max="179" step="1" value={northOffset} onChange={event => { stopDeviceHeading(); updateRoomNorth(Number(event.target.value)); }} />
          <p id="north-help">校准步骤：</p>
          <ol className="device-heading-help" id="device-heading-help" aria-labelledby="north-help">
            <li>选择相近格局，或上传户型图。</li>
            <li>站在图中立极点对应的位置，点击「校准」。</li>
            <li>平放手机，让手机顶部指向现实中的一扇门。</li>
            <li>保持手机朝向不变，点击图中的同一扇门，锁定北向。</li>
          </ol>
          <output id="device-heading" className="device-heading-reading" aria-live="off" hidden={!heading}>
            {heading && <AlignedText>{`${heading.corrected ? "朝向（相对真北）" : "朝向（相对磁北）"} ${heading.degrees}°`}</AlignedText>}
          </output>
          <div id="device-heading-settings" hidden={!heading}>
            <label htmlFor="magnetic-declination">当地磁偏角（东正西负，选填）</label>
            <input id="magnetic-declination" type="number" inputMode="decimal" min="-180" max="180" step="any" placeholder="°" value={declination} onChange={event => setDeclination(event.target.value)} />
          </div>
          <p id="device-heading-status" role="status">{message}</p>
        </div>
        <article className="palace-panel" aria-labelledby="palace-title">
          <div className="palace-header">
            <div className="palace-heading">
              <h2 id="palace-title">{reading.title}</h2>
              <span className="palace-qi">{reading.qiName}</span>
            </div>
            <span className="sector-select"><select id="room-bearing" aria-label="查看方位" value={selectedBearing} onChange={event => onBearingChange(Number(event.target.value))}>{compassNames.map((name, index) => <option key={name} value={index}>{name}</option>)}</select></span>
          </div>
          <div id="room-reading" aria-live="polite" aria-atomic="true">
            <p className="palace-intro"><AlignedText>{YEAR + " 流年"}</AlignedText><strong>{reading.starName}</strong>星飞临此宫，五气属<strong>{reading.qiName}</strong>。<strong><AlignedText>{reading.status}</AlignedText></strong><AlignedText>{reading.reason}</AlignedText></p>
            <dl className="palace-reading">
              <div><dt>宜</dt><dd><AlignedText>{reading.suitable}</AlignedText></dd></div>
              {reading.avoid && <div><dt>忌</dt><dd><AlignedText>{reading.avoid}</AlignedText></dd></div>}
            </dl>
            {reading.personal.length > 0 && <div className="palace-personal">
              {reading.personal.map(note => <p key={note}><AlignedText>{note}</AlignedText></p>)}
            </div>}
          </div>
          <p className="palace-hint">点击罗盘扇区可切换宫位{guardian && "，金色描边标示你的星宿守护方位。"}</p>
        </article>
        <aside className="compass-explanation" aria-label="流年方位与罗盘说明">
          <p><strong>※ 流年方位：</strong>指<span className="inline-number">2026</span>年（丙午年）星象轮转的轨迹。丙午年火气偏旺，能量更迭较快，需分清主次、动静相宜。</p>
          <p><strong>※ 流年飞星：</strong><span id="compass-year-stars">中心是{STAR_LABEL[yearStars.中]}（{centerQi.qi}），五黄在{yearAvoidance.wuHuangDir}。</span></p>
          <p><strong>※ 传统避忌：</strong><span id="compass-year-avoids">太岁在{yearAvoidance.taiSui}（{branchDirection(yearAvoidance.taiSui)}），岁破在{yearAvoidance.suiPo}（{branchDirection(yearAvoidance.suiPo)}），三煞在{yearAvoidance.sanShaDir}。</span></p>
          <div>
            <p><strong>※ 能区划分：</strong>比较各扇区飞星与中宫飞星的五行关系。旺气、生气归高能区，退气、死气、煞气归低能区。</p>
            <p><strong>高能区：</strong>{zoneLabels[0] || "本年八方无高能扇区"}。</p>
            <p><strong>低能区：</strong>{zoneLabels[1] || "本年八方无低能扇区"}。</p>
          </div>
        </aside>
      </div>
    </div>
  </section>;
}
