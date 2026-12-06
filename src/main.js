import {
  mansionOf, mingGua, PALACES, PLANS, REMEDIES, PRODUCTS, PROD_FILTERS,
  PALACE_DIR, STAR_LABEL, YEAR, flyingStars, qiOf, yearAvoids,
} from "./data.js?v=53";

const byId = id => document.getElementById(id);
const inlineLatin = /([A-Za-z0-9]+(?:[ ._/-][A-Za-z0-9]+)*°?)/;

// Wrap generated Latin and number runs so they share the same alignment as static copy.
function setAlignedText(element, value) {
  const parts = value.split(inlineLatin);
  element.replaceChildren(...parts.map((part, index) => {
    if (index % 2 === 0) return part;
    const span = document.createElement("span");
    span.className = "inline-number";
    span.textContent = part;
    return span;
  }));
}

let birthDate = "";
const yearField = byId("year");
const monthField = byId("month");
const dayField = byId("day");
const dateFields = [yearField, monthField, dayField];

const dateError = byId("date-error");

for (const button of document.querySelectorAll("[data-date-entry]")) {
  button.addEventListener("click", () => {
    showSection("stars");
    yearField.focus();
  });
}

function clearDateError() {
  dateError.hidden = true;
  for (const field of dateFields) field.removeAttribute("aria-invalid");
}

function showDateError(field, message) {
  setAlignedText(dateError, message);
  dateError.hidden = false;
  field.setAttribute("aria-invalid", "true");
  field.focus();
}

for (const field of dateFields) field.addEventListener("input", clearDateError);

const bottomNav = document.querySelector(".bottom-nav");
const visualViewport = window.visualViewport;
let restingViewportWidth = document.documentElement.clientWidth;
let restingViewportHeight = document.documentElement.clientHeight;
let dateKeyboardOpen = false;

// Measure the keyboard against the resting viewport. Ignore pinch zoom and small toolbar shifts.
function updateDateKeyboard() {
  const layoutWidth = document.documentElement.clientWidth;
  const layoutHeight = document.documentElement.clientHeight;
  const visibleHeight = visualViewport ? visualViewport.height * visualViewport.scale : layoutHeight;
  if (layoutWidth !== restingViewportWidth) {
    restingViewportWidth = layoutWidth;
    restingViewportHeight = layoutHeight;
  }
  restingViewportHeight = Math.max(restingViewportHeight, layoutHeight, visibleHeight);
  const editingDate = dateFields.includes(document.activeElement);
  // Keep the bar hidden through keyboard dismissal, including when focus leaves first.
  dateKeyboardOpen = (editingDate || dateKeyboardOpen) && restingViewportHeight - visibleHeight > 120;
  bottomNav.classList.toggle("date-keyboard-open", dateKeyboardOpen);
}

document.addEventListener("focusin", updateDateKeyboard);
document.addEventListener("focusout", () => requestAnimationFrame(updateDateKeyboard));
window.addEventListener("resize", updateDateKeyboard);
visualViewport?.addEventListener("resize", updateDateKeyboard);

byId("date-form").addEventListener("submit", event => {
  event.preventDefault();
  const [year, month, day] = dateFields.map(field => Number(field.value));
  const now = new Date();
  const currentYear = now.getFullYear();
  if (!yearField.validity.valid || year < 1900 || year > currentYear) {
    return showDateError(yearField, "请输入 1900 至 " + currentYear + " 之间的四位年份。");
  }
  if (!monthField.validity.valid || month < 1 || month > 12) {
    return showDateError(monthField, "月份请输入 1 至 12。");
  }

  // The UTC day count follows the entered calendar date, including leap years.
  const lastDay = new Date(Date.UTC(year, month, 0)).getUTCDate();
  if (!dayField.validity.valid || day < 1 || day > lastDay) {
    return showDateError(dayField, "这个月的日期请输入 1 至 " + lastDay + "。");
  }
  if (Date.UTC(year, month - 1, day) > Date.UTC(currentYear, now.getMonth(), now.getDate())) {
    return showDateError(dayField, "出生日期不能晚于今天。");
  }
  birthDate = [year, month, day].map(part => String(part).padStart(2, "0")).join("-");
  reveal(mansionOf(year, month, day), year);
  const result = byId("star-result");
  result.focus({ preventScroll: true });
  result.scrollIntoView({ block: "start" });
});

const pages = document.querySelectorAll("main > section");
const menuButtons = document.querySelectorAll(".bottom-nav button");

const cover = byId("cover");
const coverSky = byId("cover-sky");
const skyContext = coverSky.getContext("2d");
const reducedSkyMotion = matchMedia("(prefers-reduced-motion: reduce)");
let skyFrame;
let skyLastTime;
let skyTime = 0;
let skyWidth = 0;
let skyHeight = 0;
let skyGradient;
let skyClusters = [];

// The moving clusters are decorative and rendered independently of the reference mural.
function resizeSky() {
  const { width, height } = coverSky.getBoundingClientRect();
  if (!width || !height) return;
  const scale = Math.min(window.devicePixelRatio || 1, 2);
  skyWidth = width;
  skyHeight = height;
  coverSky.width = Math.round(width * scale);
  coverSky.height = Math.round(height * scale);
  skyContext.setTransform(coverSky.width / width, 0, 0, coverSky.height / height, 0, 0);
  skyGradient = skyContext.createRadialGradient(width / 2, height * .42, 0,
    width / 2, height * .42, Math.max(width, height) * .75);
  skyGradient.addColorStop(0, "#1a2830");
  skyGradient.addColorStop(1, "#101820");
  const radius = Math.min(width, height) * .36;
  skyClusters = Array.from({ length: 28 }, (_, index) => {
    const angle = index * Math.PI * 2 / 28;
    const ring = radius * (.55 + .45 * ((index * 7) % 10) / 10);
    const count = 3 + index % 4;
    return Array.from({ length: count }, (_, point) => {
      const bearing = angle + (point - count / 2) * .045 + Math.sin(index * 3 + point) * .03;
      const distance = ring * (1 + Math.sin(index * 5 + point * 2) * .16);
      return [width / 2 + Math.cos(bearing) * distance,
        height * .42 + Math.sin(bearing) * distance * .86, 1.1 + ((index + point) % 3) * .7];
    });
  });
  drawSky();
}

function drawSky() {
  const ctx = skyContext;
  ctx.fillStyle = skyGradient;
  ctx.fillRect(0, 0, skyWidth, skyHeight);
  ctx.lineCap = "round";
  for (let index = 0; index < 7; index++) {
    const amplitude = 26 + index % 3 * 18;
    const phase = skyTime * (.05 + index % 3 * .03);
    const color = index % 2 ? "201,164,92" : "193,74,46";
    const opacity = .05 + index % 3 * .02;
    ctx.beginPath();
    for (let x = -40; x <= skyWidth + 40; x += 14) {
      const y = skyHeight * (.08 + index * .14) +
        Math.sin(x * .012 + phase + index * 2.1) * amplitude +
        Math.sin(x * .03 + phase * 1.7) * amplitude * .3;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = `rgba(${color},${opacity})`;
    ctx.lineWidth = 10;
    ctx.stroke();
    ctx.strokeStyle = `rgba(${color},${opacity * 1.6})`;
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  skyClusters.forEach((points, index) => {
    const twinkle = .55 + .45 * Math.sin(skyTime * 1.2 + index * .7);
    ctx.strokeStyle = `rgba(201,164,92,${.28 * twinkle})`;
    ctx.lineWidth = 1;
    ctx.beginPath();
    for (const [x, y] of points) ctx.lineTo(x, y);
    ctx.stroke();
    ctx.fillStyle = `rgba(236,227,208,${.5 + .5 * twinkle})`;
    for (const [x, y, size] of points) {
      ctx.beginPath();
      ctx.arc(x, y, size, 0, Math.PI * 2);
      ctx.fill();
    }
  });
}

function animateSky(now) {
  if (skyLastTime !== undefined) skyTime += Math.min((now - skyLastTime) / 1000, .05);
  skyLastTime = now;
  drawSky();
  skyFrame = requestAnimationFrame(animateSky);
}

// Maintain one animation loop and release it when the cover is hidden or motion is reduced.
function syncSkyAnimation() {
  if (cover.hidden || document.hidden || reducedSkyMotion.matches) {
    cancelAnimationFrame(skyFrame);
    skyFrame = undefined;
    skyLastTime = undefined;
  } else if (skyFrame === undefined) {
    skyFrame = requestAnimationFrame(animateSky);
  }
}

new ResizeObserver(resizeSky).observe(coverSky);
document.addEventListener("visibilitychange", syncSkyAnimation);
reducedSkyMotion.addEventListener("change", syncSkyAnimation);
resizeSky();
syncSkyAnimation();

// Keep one page visible while preserving the readings and upload across menu switches.
function showSection(page) {
  for (const section of pages) {
    section.hidden = section.id !== page;
  }
  syncSkyAnimation();
  // The chart is a child of the star result flow, with no separate menu item.
  const menuPage = page === "star-chart" ? "stars" : page;
  for (const button of menuButtons) {
    if (button.dataset.page === menuPage) button.setAttribute("aria-current", "page");
    else button.removeAttribute("aria-current");
  }
  byId(page).querySelector("h1").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

for (const button of document.querySelectorAll("[data-page], [data-open-page]")) {
  button.addEventListener("click", () => showSection(button.dataset.page ?? button.dataset.openPage));
}

let planGuardian;
let starGua;

function reveal(mansion, year) {
  const { n: name, palace, yaoxing, beast } = mansion;
  const { name: symbol, dir: direction, img, tip } = PALACES[palace];
  planGuardian = { name, symbol, direction, kw: mansion.kw, motto: mansion.motto };
  byId("guardian").textContent = name;
  byId("star-symbol").textContent = symbol;
  byId("star-traits").textContent = yaoxing + "曜 · " + beast;
  const resultDate = byId("star-date");
  resultDate.dateTime = birthDate;
  const dateParts = birthDate.split("-").map(Number);
  resultDate.replaceChildren();
  for (const [index, suffix] of ["年", "月", "日"].entries()) {
    const number = document.createElement("span");
    number.className = "inline-number";
    number.textContent = dateParts[index];
    if (index > 0) resultDate.append(" ");
    resultDate.append(number, " " + suffix);
  }
  const art = byId("star-visual");
  // 参考数据保留原路径，这里只映射目录，继续使用本项目的壁画。
  art.src = img.replace("assets/gen/", "assets/gens/");
  art.alt = symbol + "壁画风插图";
  const male = document.querySelector('input[name="birth-sex"]:checked').value === "male";
  starGua = birthGua(birthDate, male);
  // 与参考源码一致，布局建议直接使用出生年份及是否为女性计算吉方。
  const { goodDirs } = mingGua(year, !male);
  renderStarReading(mansion, symbol, direction, tip, goodDirs);
  byId("star-result").hidden = false;
  renderCalendar(calendarMonth);
  drawRoomCompass();
  drawStarChart();
}

// 养元画笺沿用按 2 月 4 日换年的命卦口径。
function birthGua(date, male) {
  const year = Number(date.slice(0, 4)) - Number(date.slice(5) < "02-04");
  let gua = positiveModulo(male ? 2 - year : year - 5, 9) || 9;
  if (gua === 5) gua = male ? 2 : 8;
  const east = [1, 3, 4, 9].includes(gua);
  return {
    name: " 坎坤震巽 乾兑艮离"[gua],
    number: gua,
    polarity: [1, 3, 6, 8].includes(gua) ? "阳宫" : "阴宫",
    group: east ? "东四命" : "西四命",
    directions: east ? ["北", "南", "东", "东南"] : ["西南", "西", "西北", "东北"],
  };
}

function renderStarReading(mansion, symbol, direction, tip, layoutDirections) {
  // 新版将典故和启示分开提供，旧版以 em 标记寄语。
  const [origin, reflection = ""] = (mansion.legend ?? "").split("<em>");
  byId("bond-text").textContent = mansion.intro ?? origin;
  byId("bond-reflection").textContent = mansion.insight ?? reflection.replace("</em>", "");
  // Both markers can coexist on one point when the two traditions indicate the same direction.
  for (const point of document.querySelectorAll(".guardian-point")) {
    const bearing = point.dataset.bearing;
    point.classList.toggle("is-guardian", bearing === direction);
    point.classList.toggle("is-layout", layoutDirections.includes(bearing));
  }
  byId("guardian-symbol").textContent = "星宿守护方位 · " + symbol;
  byId("direction-guide").textContent = tip;
  byId("guardian-layout-guide").textContent = "结合你的方位特质，床与书桌的朝向可优先考虑" +
    layoutDirections.join("、") + "这四个方向。";
  byId("star-reading").hidden = false;
}

const compassNames = "北 东北 东 东南 南 西南 西 西北".split(" ");
const mountainNames = [..."子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬"];
const compassPalaces = Object.keys(PALACE_DIR).sort((a, b) => PALACE_DIR[a].deg - PALACE_DIR[b].deg);
const yearStars = flyingStars(YEAR);
const yearAvoidance = yearAvoids(YEAR);
const roomCanvas = byId("room-compass");
const compassRadius = roomCanvas.width * .46;
const sectorRadius = compassRadius * .78;
const roomQiColors = {
  "qi-wang": "rgba(193,74,46,0.30)",
  "qi-sheng": "rgba(126,147,112,0.30)",
  "qi-sha": "rgba(30,30,30,0.42)",
  "qi-si": "rgba(74,107,118,0.30)",
  "qi-tui": "rgba(201,164,92,0.16)",
};

function roomCompassRadius() {
  return byId("room-compass").width * .46;
}
const roomGuidance = [
  "清理通道，保持出入顺手。",
  "可以用来收纳，或留作安静的阅读角。如果光线偏暗，可以加一盏灯。",
  "整理常用物品，让采光和取用都更方便。",
  "留出明亮整洁的桌面，方便学习和工作。",
  "以安静整洁为主，保持通行畅通。",
  "收好尖锐工具，避免堆积杂物。",
  "减少噪声来源，留出交流和走动的空间。",
  "留意通风和光线，保持角落干爽。",
];
function sectorIndex(bearing, count) {
  return Math.floor((bearing + 180 / count) / (360 / count)) % count;
}

const roomOptions = [...document.querySelectorAll("[data-preset]")];
for (const button of roomOptions) {
  const plan = PLANS.find(({ id }) => id === button.dataset.preset);
  if (plan) setAlignedText(button, plan.name);
}
const roomBearing = byId("room-bearing");
const northSlider = byId("north-offset");
const northReset = byId("north-reset");
const uploadButton = byId("choose-plan");
const planFile = byId("plan-file");
const planStatus = byId("plan-status");
const planError = byId("plan-error");
let roomIndex = 0;
let northOffset = 0;
let uploadedRoom;
let uploadRequest;

// Furniture stays in sheet coordinates. Bearings rotate clockwise with calibrated north.
const rooms = [
  [[210, 205, 220, 225], [[230, 226, 75, 120, "床"], [345, 230, 65, 50, "桌"], [350, 363, 60, 48, "衣柜"]]],
  {
    // 按参考图比例将户型居中。门窗位置在墙线上留空，厨房与客厅连通。
    walls: [
      [242, 170, 242, 470], [398, 170, 398, 470],
      [242, 170, 253, 170], [381, 170, 398, 170],
      [242, 334, 353, 334], [387, 334, 398, 334],
      [329, 334, 329, 353], [329, 379, 329, 394], [242, 394, 329, 394],
      [242, 470, 251, 470], [295, 470, 361, 470], [387, 470, 398, 470],
    ],
    glazing: [[253, 170, 381, 170], [242, 201, 398, 201], [251, 470, 295, 470]],
    // 门扇以铰链为圆心，从闭合位置扫到参考图中的开启位置。
    doors: [[387, 334, 34, Math.PI], [329, 353, 26, Math.PI / 2], [387, 470, 26, Math.PI]],
    labels: [[320, 186, "阳台"], [320, 265, "主卧"], [281, 362, "卫生间"],
      [364, 396, "客厅"], [287, 433, "厨房"]],
  },
  [[201, 194, 238, 250], [[222, 215, 82, 117, "床"], [333, 215, 83, 117, "床"], [243, 361, 151, 61, "书桌"]]],
  [[185, 216, 270, 208], [[207, 242, 94, 61, "工位"], [337, 242, 94, 61, "工位"], [253, 348, 133, 51, "会议桌"]]],
];
const normalizeBearing = bearing => ((bearing % 360) + 360) % 360;
const setPressed = (buttons, selected) => buttons.forEach(button => button.setAttribute("aria-pressed", String(button === selected)));
for (const [index, name] of compassNames.entries()) roomBearing.add(new Option(name, index));
byId("compass-year-stars").textContent = "中心是" + STAR_LABEL[yearStars.中] +
  "，五黄在" + yearAvoidance.wuHuangDir + "。";
const branchDirection = branch => compassNames[sectorIndex(mountainNames.indexOf(branch) * 15, 8)];
byId("compass-year-avoids").textContent = "太岁在" + yearAvoidance.taiSui +
  "（" + branchDirection(yearAvoidance.taiSui) + "），岁破在" + yearAvoidance.suiPo +
  "（" + branchDirection(yearAvoidance.suiPo) + "），三煞在" + yearAvoidance.sanShaDir + "。";

byId("open-guardian-plan").addEventListener("click", () => {
  roomBearing.value = compassNames.indexOf(planGuardian.direction);
  showSection("plan");
  drawRoomCompass();
});

uploadButton.addEventListener("click", () => planFile.click());
planFile.addEventListener("change", async () => {
  const file = planFile.files[0];
  if (!file) return;
  planFile.value = "";
  uploadRequest?.abort();
  const request = new AbortController();
  uploadRequest = request;
  planError.hidden = true;
  planStatus.hidden = false;
  planStatus.textContent = "正在识别户型和太极点…";
  let image;
  try {
    image = await createImageBitmap(file, { imageOrientation: "from-image" });
    const response = await fetch("/api/taiji", { method: "POST", body: file, signal: request.signal });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error || "户型识别未完成。");
    if (uploadRequest !== request) return;
    const { point, outline } = result;
    if (![point?.x, point?.y].every(value => Number.isFinite(value) && value >= 0 && value <= 1) ||
        !Array.isArray(outline) || outline.length < 3 ||
        outline.some(vertex => !Array.isArray(vertex) || vertex.length !== 2 || !vertex.every(Number.isFinite))) {
      throw new Error("户型识别结果缺少有效坐标。");
    }
    uploadedRoom?.image.close();
    uploadedRoom = { image, point, outline };
    image = undefined;
    setPressed([...roomOptions, uploadButton], uploadButton);
    const caption = byId("plan-name");
    caption.textContent = file.name;
    caption.hidden = false;
    planStatus.textContent = "已在罗盘中标出户型和太极点。";
    drawRoomCompass();
  } catch (error) {
    if (uploadRequest !== request) return;
    planStatus.hidden = true;
    planError.hidden = false;
    planError.textContent = error instanceof SyntaxError ? "识别服务未返回有效结果。" :
      (error.message || "无法读取户型图，请重新选择。");
  } finally {
    image?.close();
    if (uploadRequest === request) uploadRequest = undefined;
  }
});

// Align the model's normalized point with the compass origin and preserve the image aspect ratio.
function drawUploadedRoom(ctx) {
  const { image, point, outline } = uploadedRoom;
  const farthestX = image.width * Math.max(point.x, 1 - point.x);
  const farthestY = image.height * Math.max(point.y, 1 - point.y);
  const scale = 199 / Math.hypot(farthestX, farthestY);
  const width = image.width * scale;
  const height = image.height * scale;
  const left = -width * point.x;
  const top = -height * point.y;
  ctx.drawImage(image, left, top, width, height);
  ctx.beginPath();
  for (const [x, y] of outline) ctx.lineTo(left + x * width, top + y * height);
  ctx.closePath();
  ctx.strokeStyle = "#b55336";
  ctx.lineWidth = 2;
  ctx.stroke();
}

function traceRoomSector(ctx, index) {
  const angle = index * Math.PI / 4 - Math.PI / 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, sectorRadius, angle - Math.PI / 8, angle + Math.PI / 8);
  ctx.closePath();
}

function drawRoomCompass() {
  const ctx = roomCanvas.getContext("2d");
  const selected = Number(roomBearing.value);
  const guardian = compassNames.indexOf(planGuardian?.direction);
  const north = northOffset * Math.PI / 180;
  const { width, height } = roomCanvas;
  const cx = width / 2;
  const cy = height / 2;
  const font = getComputedStyle(roomCanvas).fontFamily;
  const dial = ctx.createRadialGradient(cx, cy, 0, cx, cy, compassRadius * 1.15);
  dial.addColorStop(0, "#18242c");
  dial.addColorStop(1, "#101820");
  ctx.fillStyle = dial;
  ctx.fillRect(0, 0, width, height);
  ctx.save();
  ctx.translate(cx, cy);
  if (uploadedRoom) drawUploadedRoom(ctx);
  ctx.rotate(north);

  // Match the reference five-Qi palette, with a lighter overlay on uploaded plans.
  ctx.globalAlpha = uploadedRoom ? .72 : 1;
  for (const [index, palace] of compassPalaces.entries()) {
    traceRoomSector(ctx, index);
    ctx.fillStyle = roomQiColors[qiOf(yearStars[palace], yearStars.中).cls];
    ctx.fill();
  }
  if (guardian >= 0) {
    traceRoomSector(ctx, guardian);
    ctx.fillStyle = "rgba(201,164,92,0.35)";
    ctx.fill();
    ctx.strokeStyle = "rgba(201,164,92,0.9)";
    ctx.lineWidth = 2;
    ctx.stroke();
  }
  ctx.globalAlpha = 1;
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(201,164,92,0.5)";
  const innerRing = compassRadius * .82;
  for (const radius of [innerRing, compassRadius]) {
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  ctx.strokeStyle = "rgba(236,227,208,0.14)";
  ctx.beginPath();
  for (let index = 0; index < compassNames.length; index++) {
    const angle = index * Math.PI / 4 - 5 * Math.PI / 8;
    ctx.moveTo(Math.cos(angle) * 4, Math.sin(angle) * 4);
    ctx.lineTo(Math.cos(angle) * innerRing, Math.sin(angle) * innerRing);
  }
  ctx.stroke();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = width * .026 + "px " + font;
  ctx.fillStyle = "rgba(236,227,208,0.75)";
  const mountainRadius = compassRadius * .91;
  // The reference dial starts at 壬. Branch calculations still use 子 at true north.
  for (let index = 0; index < mountainNames.length; index++) {
    const angle = index * Math.PI / 12;
    const name = mountainNames[(index + mountainNames.length - 1) % mountainNames.length];
    ctx.save();
    ctx.translate(Math.sin(angle) * mountainRadius, -Math.cos(angle) * mountainRadius);
    ctx.rotate(angle);
    ctx.fillText(name, 0, 0);
    ctx.restore();
  }
  ctx.restore();

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const labelRadius = compassRadius * .70;
  for (const [index, palace] of compassPalaces.entries()) {
    const angle = north + index * Math.PI / 4;
    const x = cx + Math.sin(angle) * labelRadius;
    const y = cy - Math.cos(angle) * labelRadius;
    ctx.font = "600 " + width * .030 + "px " + font;
    ctx.fillStyle = index === selected ? "#c9a45c" : "rgba(236,227,208,0.92)";
    ctx.fillText(compassNames[index], x, y - width * .014);
    ctx.font = width * .020 + "px " + font;
    ctx.fillStyle = index === selected ? "rgba(201,164,92,0.85)" : "rgba(236,227,208,0.55)";
    ctx.fillText(STAR_LABEL[yearStars[palace]], x, y + width * .016);
  }

  if (!uploadedRoom) drawRoomPreset(ctx);
  const northRadius = compassRadius * 1.02;
  ctx.save();
  ctx.translate(cx + Math.sin(north) * northRadius, cy - Math.cos(north) * northRadius);
  ctx.rotate(north);
  ctx.beginPath();
  ctx.moveTo(0, -8);
  ctx.lineTo(5, 5);
  ctx.lineTo(-5, 5);
  ctx.closePath();
  ctx.fillStyle = "#c14a2e";
  ctx.fill();
  ctx.font = "600 " + width * .024 + "px " + font;
  ctx.fillText("北", 0, 17);
  ctx.restore();

  ctx.fillStyle = "#c14a2e";
  ctx.beginPath();
  ctx.arc(cx, cy, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = "rgba(193,74,46,0.6)";
  ctx.beginPath();
  ctx.arc(cx, cy, 9, 0, Math.PI * 2);
  ctx.stroke();
  ctx.font = width * .018 + "px " + font;
  ctx.fillStyle = "rgba(236,227,208,0.8)";
  ctx.fillText("立极", cx, cy + 17);
  byId("compass-guardian").hidden = guardian < 0;
  const direction = compassNames[selected];
  const title = byId("palace-title");
  // Skip text updates during calibration so assistive technology only announces a new selection.
  if (title.textContent === direction) return;
  const palace = compassPalaces[selected];
  const star = yearStars[palace];
  const qi = qiOf(star, yearStars.中);
  title.textContent = direction;
  // Update the traditional reading and practical advice together when the palace changes.
  const reading = byId("room-reading");
  setAlignedText(reading, direction + "在八卦方位里称为" + palace +
    "宫。按" + YEAR + "年流年飞星的排法，此处是" + STAR_LABEL[star] +
    "，五气归为" + qi.qi + "。");
  reading.append(document.createElement("br"), "建议：" + roomGuidance[selected]);
}

function drawRoomPreset(ctx) {
  const preset = rooms[roomIndex];
  ctx.strokeStyle = "#f4dab1";
  ctx.lineWidth = 3;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "19px " + getComputedStyle(roomCanvas).fontFamily;
  if (preset.walls) {
    drawRoomBlueprint(ctx, preset);
    return;
  }
  const [outline, furniture] = preset;
  ctx.strokeRect(...outline);
  ctx.lineWidth = 1;
  for (const [x, y, width, height, label] of furniture) {
    ctx.fillStyle = "#162a24";
    ctx.fillRect(x, y, width, height);
    ctx.strokeRect(x, y, width, height);
    ctx.fillStyle = "#f4dab1";
    ctx.fillText(label, x + width / 2, y + height / 2);
  }
}

function drawRoomBlueprint(ctx, { walls, glazing, doors, labels }) {
  ctx.beginPath();
  for (const [x1, y1, x2, y2] of walls) {
    ctx.moveTo(x1, y1);
    ctx.lineTo(x2, y2);
  }
  ctx.stroke();

  ctx.lineWidth = 1;
  ctx.beginPath();
  for (const [x1, y1, x2, y2] of glazing) {
    ctx.moveTo(x1, y1 - 1);
    ctx.lineTo(x2, y2 - 1);
    ctx.moveTo(x1, y1 + 1);
    ctx.lineTo(x2, y2 + 1);
  }
  for (const [x, y, radius, closedAngle] of doors) {
    const openAngle = closedAngle + Math.PI / 2;
    ctx.moveTo(x + radius * Math.cos(closedAngle), y + radius * Math.sin(closedAngle));
    ctx.arc(x, y, radius, closedAngle, openAngle);
    ctx.lineTo(x, y);
  }
  ctx.stroke();

  ctx.fillStyle = "#f4dab1";
  for (const [x, y, label] of labels) ctx.fillText(label, x, y);
}

roomOptions.forEach((button, index) => button.addEventListener("click", () => {
  uploadRequest?.abort();
  uploadRequest = undefined;
  uploadedRoom?.image.close();
  uploadedRoom = undefined;
  roomIndex = index;
  setPressed([...roomOptions, uploadButton], button);
  byId("plan-name").hidden = true;
  planStatus.hidden = true;
  planError.hidden = true;
  drawRoomCompass();
}));
roomBearing.addEventListener("change", drawRoomCompass);
roomCanvas.addEventListener("click", event => {
  const box = roomCanvas.getBoundingClientRect();
  const dx = (event.clientX - box.left) / box.width * roomCanvas.width - roomCanvas.width / 2;
  const dy = (event.clientY - box.top) / box.height * roomCanvas.height - roomCanvas.height / 2;
  const distance = Math.hypot(dx, dy);
  if (distance < 16 || distance > sectorRadius) return;
  roomBearing.value = sectorIndex(normalizeBearing(Math.atan2(dx, -dy) * 180 / Math.PI - northOffset), 8);
  drawRoomCompass();
});
function updateRoomNorth() {
  northOffset = Number(northSlider.value);
  byId("north-value").value = northOffset + "°";
  northReset.disabled = northOffset === 0;
  drawRoomCompass();
}
northSlider.addEventListener("input", updateRoomNorth);
northReset.addEventListener("click", () => {
  northSlider.value = "0";
  northSlider.focus();
  updateRoomNorth();
});

const practiceTabs = [...document.querySelectorAll("[data-practice]")];
for (const button of practiceTabs) {
  button.addEventListener("click", () => {
    setPressed(practiceTabs, button);
    for (const tab of practiceTabs) byId(tab.dataset.practice).hidden = tab !== button;
  });
}

function createOptions(container, labels, render) {
  const buttons = labels.map((label, index) => {
    const button = document.createElement("button");
    button.type = "button";
    setAlignedText(button, label);
    button.addEventListener("click", () => {
      setPressed(buttons, button);
      render(index);
    });
    return button;
  });
  container.append(...buttons);
  buttons[0].click();
}

createOptions(byId("wish-options"), REMEDIES.map(({ name }) => name), index => {
  const { dir, moves } = REMEDIES[index];
  byId("wish-direction").textContent = dir;
  byId("wish-steps").replaceChildren(...moves.map(({ t: title }) => {
    const item = document.createElement("li");
    item.textContent = title;
    return item;
  }));
});
createOptions(byId("object-options"), PROD_FILTERS.map(({ name }) => name), index => {
  const { id } = PROD_FILTERS[index];
  byId("object-list").replaceChildren(...PRODUCTS.filter(product => id === "all" || product.for.includes(id))
    .map(({ name, xingName, put }) => {
      const card = document.createElement("article");
      card.className = "object-card";
      const title = document.createElement("h3");
      title.textContent = name;
      const details = document.createElement("p");
      details.textContent = xingName + " · 建议摆放：" + put;
      card.append(title, details);
      return card;
    }));
});

const chart = byId("chart-canvas");
const chartArtwork = byId("star-visual");
const chartStatus = byId("chart-status");
const chartDownload = byId("download-chart");
let cloudPhase = .8;

function paintChartLine(ctx, value, y, size, color, weight = 400, centerX = chart.width / 2) {
  ctx.font = weight + " " + size + "px " + getComputedStyle(chart).fontFamily;
  ctx.fillStyle = color;
  ctx.textAlign = "left";
  const parts = value.split(inlineLatin);
  const widths = parts.map(part => ctx.measureText(part).width);
  let x = centerX - widths.reduce((sum, width) => sum + width, 0) / 2;
  // Apply the same small downward adjustment as the page's inline text styles.
  parts.forEach((part, index) => {
    ctx.fillText(part, x, y + (index % 2 ? size * .08 : 0));
    x += widths[index];
  });
}

function paintChartFrame(ctx) {
  const { width, height } = chart;
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, "#1a2830");
  gradient.addColorStop(1, "#101820");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.lineCap = "round";
  ctx.lineWidth = 12;
  for (let band = 0; band < 9; band++) {
    ctx.beginPath();
    for (let x = -24; x <= width + 24; x += 12) {
      const y = height * (.05 + band * .11) +
        Math.sin(x * .011 + cloudPhase + band * 1.7) * 30 + Math.sin(x * .031 + band) * 10;
      ctx.lineTo(x, y);
    }
    ctx.strokeStyle = band % 2 ? "#c9a45c16" : "#c14a2e15";
    ctx.stroke();
  }
  for (const [inset, color, thickness] of [[34, "#c9a45cb3", 2], [46, "#c9a45c59", 1]]) {
    ctx.strokeStyle = color;
    ctx.lineWidth = thickness;
    ctx.strokeRect(inset, inset, width - inset * 2, height - inset * 2);
  }
}

function paintChartArtwork(ctx) {
  const boxWidth = chart.width - 220;
  const boxHeight = 398;
  const x = (chart.width - boxWidth) / 2;
  const y = 133;
  const { naturalWidth, naturalHeight } = chartArtwork;
  // The printed panel crops the portrait to the landscape window of the reference.
  const cropHeight = naturalWidth * boxHeight / boxWidth;
  const top = (naturalHeight - cropHeight) / 2;
  ctx.drawImage(chartArtwork, 0, top, naturalWidth, cropHeight, x, y, boxWidth, boxHeight);
  ctx.strokeStyle = "#c9a45c80";
  ctx.lineWidth = 1.5;
  ctx.strokeRect(x, y, boxWidth, boxHeight);
}

function drawStarChart() {
  if (!planGuardian) return;
  const ctx = chart.getContext("2d");
  const ready = chartArtwork.complete && chartArtwork.naturalWidth > 0;
  chartDownload.disabled = !ready;
  chartStatus.hidden = ready;
  if (!ready) chartStatus.textContent = chartArtwork.complete ? "四象图暂时无法加载，请重新测算后再试。" : "正在载入四象图…";
  paintChartFrame(ctx);
  if (ready) paintChartArtwork(ctx);
  const { name, direction, symbol, kw: starSubtitle, motto } = planGuardian;
  const [year, month, day] = birthDate.split("-").map(Number);
  paintChartLine(ctx, "养元小筑 · URBAN MUSE", 101, 28, "#c9a45c");
  paintChartLine(ctx, name, 628, 86, "#ece3d0", 900);
  paintChartLine(ctx, symbol + " · " + starSubtitle, 682, 34, "#e78262", 650);

  // Align the direction panel and footer rule with the portrait's edges.
  const panelWidth = chart.width - 220;
  const panelLeft = (chart.width - panelWidth) / 2;
  const panelTop = 723;
  const panelHeight = 120;
  const center = chart.width / 2;
  ctx.fillStyle = "#101820b3";
  ctx.fillRect(panelLeft, panelTop, panelWidth, panelHeight);
  ctx.strokeStyle = "#c9a45c66";
  ctx.lineWidth = 1;
  ctx.strokeRect(panelLeft, panelTop, panelWidth, panelHeight);
  ctx.beginPath();
  ctx.moveTo(center, panelTop + 18);
  ctx.lineTo(center, panelTop + panelHeight - 18);
  ctx.moveTo(panelLeft, 1018);
  ctx.lineTo(panelLeft + panelWidth, 1018);
  ctx.stroke();
  const guardianX = center - panelWidth / 4;
  const goodDirsX = center + panelWidth / 4;
  paintChartLine(ctx, "守护方位", 765, 26, "#d7b677", 650, guardianX);
  paintChartLine(ctx, "吉方", 765, 26, "#d7b677", 650, goodDirsX);
  paintChartLine(ctx, direction + "方", 812, 36, "#e1d7c1", 650, guardianX);
  paintChartLine(ctx, starGua.directions.join("  "), 812, 36, "#e1d7c1", 650, goodDirsX);
  if (motto) {
    const quoteSize = 48;
    ctx.font = "650 " + quoteSize + "px " + getComputedStyle(chart).fontFamily;
    // Keep longer mottos within the panel while preserving a larger type hierarchy.
    const fittedSize = Math.min(quoteSize, Math.floor(panelWidth * quoteSize / ctx.measureText(motto).width));
    paintChartLine(ctx, motto, 948, fittedSize, "#ffda97", 650);
  }
  paintChartLine(ctx, "生辰 " + year + "年" + month + "月" + day + "日 · 值日星宿", 1069, 28, "#e1d7c1");
  paintChartLine(ctx, "2026丙午流年 · 文化参考 人事为本", 1113, 24, "#bcaf99");
  const description = name + "养元画笺，守护方位" + direction + "方，吉方" + starGua.directions.join("、");
  chart.setAttribute("aria-label", motto ? description + "。" + motto : description);
}

chartArtwork.addEventListener("load", drawStarChart);
chartArtwork.addEventListener("error", drawStarChart);
byId("change-chart").addEventListener("click", () => {
  cloudPhase += 2.37;
  drawStarChart();
});
chartDownload.addEventListener("click", () => {
  drawStarChart();
  if (chartDownload.disabled) return;
  const download = document.createElement("a");
  try {
    download.href = chart.toDataURL("image/png");
  } catch {
    chartStatus.hidden = false;
    chartStatus.textContent = "请通过项目预览地址打开页面后下载画笺。";
    return;
  }
  download.download = "养元画笺-" + planGuardian.name + ".png";
  download.click();
});
drawRoomCompass();
drawStarChart();
document.fonts.ready.then(() => {
  drawRoomCompass();
  drawStarChart();
});

function positiveModulo(value, divisor) {
  return ((value % divisor) + divisor) % divisor;
}

const civilNow = new Date();
let calendarMonth = 0;
const monthLabels = Array.from({ length: 6 }, (_, index) => {
  const month = new Date(Date.UTC(civilNow.getFullYear(), civilNow.getMonth() + index, 1));
  return month.getUTCFullYear() + " 年 " + (month.getUTCMonth() + 1) + " 月";
});

// Use civil-day arithmetic and approximate solar-month boundaries for the traditional selector.
function renderCalendar(index) {
  calendarMonth = index;
  const first = new Date(Date.UTC(civilNow.getFullYear(), civilNow.getMonth() + index, 1));
  const year = first.getUTCFullYear();
  const month = first.getUTCMonth();
  const dayCount = new Date(Date.UTC(year, month + 1, 0)).getUTCDate();
  const junction = [6, 4, 6, 5, 6, 6, 7, 8, 8, 8, 7, 7][month];
  const stems = "甲乙丙丁戊己庚辛壬癸";
  const branches = "子丑寅卯辰巳午未申酉戌亥";
  const cycle = "建除满平定执破危成收开闭";
  const weekdays = "日一二三四五六";
  const birthYear = birthDate ? Number(birthDate.slice(0, 4)) - Number(birthDate.slice(5) < "02-04") : undefined;
  const cards = [];
  for (let day = 1; day <= dayCount; day++) {
    if (Math.abs(day - junction) <= 1) continue;
    const utc = Date.UTC(year, month, day);
    const sexagenary = positiveModulo(utc / 86400000 + 2440588 + 49, 60);
    const dayBranch = sexagenary % 12;
    const monthBranch = positiveModulo(month + Number(day > junction), 12);
    const yearBranch = positiveModulo(year - 4 - Number(month === 0 || (month === 1 && day < 4)), 12);
    const duty = cycle[positiveModulo(dayBranch - monthBranch, 12)];
    if (!"除定执危成开".includes(duty) ||
        positiveModulo(dayBranch - yearBranch, 12) === 6 ||
        (birthYear !== undefined && positiveModulo(dayBranch - (birthYear - 4), 12) === 6)) continue;
    const card = document.createElement("li");
    const number = document.createElement("strong");
    number.className = "inline-number";
    number.textContent = day;
    const detail = document.createElement("span");
    detail.textContent = "周" + weekdays[new Date(utc).getUTCDay()] + " · " +
      stems[sexagenary % 10] + branches[dayBranch] + " · " + duty + "日";
    card.append(number, " 日", detail);
    cards.push(card);
  }
  byId("calendar-days").replaceChildren(...cards);
  setAlignedText(byId("day-summary"), "本月筛出 " + cards.length + " 个参考日期。" +
    (birthDate ? "已避开按出生年推算的生肖相冲日。" : "完成本命星垣测算后可按生肖再筛选。"));
}

createOptions(byId("month-options"), monthLabels, renderCalendar);

// A direct test link opens the compass without going through the home page.
if (window.location.hash === "#plan") showSection("plan");
