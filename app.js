"use strict";

const groups = [
  ["东方青龙", "东", "角木蛟 亢金龙 氐土貉 房日兔 心月狐 尾火虎 箕水豹"],
  ["北方玄武", "北", "斗木獬 牛金牛 女土蝠 虚日鼠 危月燕 室火猪 壁水貐"],
  ["西方白虎", "西", "奎木狼 娄金狗 胃土雉 昴日鸡 毕月乌 觜火猴 参水猿"],
  ["南方朱雀", "南", "井木犴 鬼金羊 柳土獐 星日马 张月鹿 翼火蛇 轸水蚓"],
];
const mansions = groups.flatMap(([symbol, direction, names]) =>
  names.split(" ").map(name => ({ name, symbol, direction }))
);

// 乾隆三十年时宪书二月十九（1765-03-10）值昴，采用该版觜前参后顺序。
// 用 UTC 计算公历日期差，避免本地夏令时导致一日偏差。
const anchorDay = Date.UTC(1765, 2, 10);
const anchorIndex = mansions.findIndex(({ name }) => name === "昴日鸡");
function calculateMansion(value) {
  const [year, month, day] = value.split("-").map(Number);
  const offset = (Date.UTC(year, month - 1, day) - anchorDay) / 86400000;
  return mansions[((anchorIndex + offset) % 28 + 28) % 28];
}

const byId = id => document.getElementById(id);
const beastArt = { 东: "east", 西: "west", 南: "south", 北: "north" };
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
  reveal(calculateMansion(birthDate));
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

function reveal(mansion) {
  planGuardian = mansion;
  const { name, symbol, direction } = mansion;
  byId("guardian").textContent = name;
  byId("star-symbol").textContent = symbol;
  byId("star-traits").textContent = name[1] + "曜 · " + name[2];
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
  art.src = "star-art/beast-" + beastArt[direction] + ".jpg";
  art.alt = symbol + "壁画风插图";
  const male = document.querySelector('input[name="birth-sex"]:checked').value === "male";
  starGua = birthGua(birthDate, male);
  renderStarReading(mansion, starGua.directions);
  byId("star-result").hidden = false;
  renderCalendar(calendarMonth);
  drawRoomCompass();
  drawStarChart();
}

// The four Eight Mansions placements depend on birth year and sex, not the daily mansion.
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

const guardianDirectionAdvice = {
  东: "东方青龙，主生机与活力。你房间的东侧宜保持明亮通透，建议留一扇能迎进晨光的窗，或摆放几盆生机盎然的绿植，让空间多一分自然的生气。",
  西: "西方白虎，象征力量与秩序。你房间的西侧宜保持清爽有序，建议把常用物品固定收纳；如果午后西晒太强，可以用窗帘柔化光线，让空间更舒适。",
  南: "南方朱雀，象征明亮与热情。你房间的南侧宜让自然光照进常用区域，建议移开挡光的高家具，或在光线不足时补一盏灯，让空间更明快。",
  北: "北方玄武，象征安稳与沉静。你房间的北侧宜保持干爽、安静，建议给大件家具背后留出通风空隙，并留意墙角是否潮湿，让空间更适合休息。",
};

function renderStarReading({ name, symbol, direction }, layoutDirections) {
  const mansionName = name[0] + "宿";
  const isJiaomu = name === "角木蛟";
  const origin = byId("bond-text");
  const guidance = byId("bond-reflection");
  if (name === "房日兔") {
    const emphasis = document.createElement("strong");
    emphasis.textContent = "核心与通途";
    origin.replaceChildren("房宿，位于东方青龙之腹，古称“天驷”。它是日月星辰运行的必经之路，在传统文化中象征着", emphasis, "。");
    guidance.textContent = "这意味着你拥有成为焦点的潜力，不必总是习惯性地退让或做背景板。在生活中，请大方地把那个光线最好的位置留给自己，去接纳属于你的明朗与高光。";
  } else {
    origin.textContent = isJiaomu
      ? "角宿居东方青龙七宿之首。古人把它想作龙角，也从它在春日黄昏升起的景象联想到「龙抬头」。晋城府城玉皇庙保存了角木蛟的彩塑。"
      : mansionName + "属于" + symbol + "七宿之一。" + name + "是这一宿的神灵形象，即你的守护神。名字由宿名、七曜和动物组成。";
    guidance.textContent = isJiaomu
      ? "从「初露头角」的意象里，借一句给自己的提醒：有想做的事时，先迈出一小步。"
      : "借" + name + "的形象做一次自省：画中哪个神情或姿态让你想到自己？你可以把那一点留作今天的提醒。";
  }
  // Both markers can coexist on one point when the two traditions indicate the same direction.
  for (const point of document.querySelectorAll(".guardian-point")) {
    const bearing = point.dataset.bearing;
    point.classList.toggle("is-guardian", bearing === direction);
    point.classList.toggle("is-layout", layoutDirections.includes(bearing));
  }
  byId("guardian-symbol").textContent = "星宿守护方位 · " + symbol;
  byId("direction-guide").textContent = guardianDirectionAdvice[direction];
  byId("guardian-layout-guide").textContent = "结合你的方位特质，床与书桌的朝向可优先考虑" +
    layoutDirections.join("、") + "这四个方向。";
  byId("star-reading").hidden = false;
}

const compassNames = "北 东北 东 东南 南 西南 西 西北".split(" ");
const mountainNames = [..."子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬"];
function sectorIndex(bearing, count) {
  return Math.floor((bearing + 180 / count) / (360 / count)) % count;
}

const roomCanvas = byId("room-compass");
const roomOptions = [...document.querySelectorAll("[data-preset]")];
const roomBearing = byId("room-bearing");
const northSlider = byId("north-offset");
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
  [[185, 205, 270, 225], [[205, 227, 95, 105, "床"], [333, 227, 97, 75, "客厅"], [335, 343, 90, 60, "厨房"]]],
  [[201, 194, 238, 250], [[222, 215, 82, 117, "床"], [333, 215, 83, 117, "床"], [243, 361, 151, 61, "书桌"]]],
  [[185, 216, 270, 208], [[207, 242, 94, 61, "工位"], [337, 242, 94, 61, "工位"], [253, 348, 133, 51, "会议桌"]]],
];
const normalizeBearing = bearing => ((bearing % 360) + 360) % 360;
const setPressed = (buttons, selected) => buttons.forEach(button => button.setAttribute("aria-pressed", String(button === selected)));
for (const [index, name] of compassNames.entries()) roomBearing.add(new Option(name, index));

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

function drawRoomCompass() {
  const ctx = roomCanvas.getContext("2d");
  const selected = Number(roomBearing.value);
  const guardian = compassNames.indexOf(planGuardian?.direction);
  const north = northOffset * Math.PI / 180;
  ctx.fillStyle = "#142727";
  ctx.fillRect(0, 0, 640, 640);
  ctx.save();
  ctx.translate(320, 320);
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  if (uploadedRoom) drawUploadedRoom(ctx);
  for (const radius of [233, 287]) {
    ctx.strokeStyle = "#b29b6c";
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0, Math.PI * 2);
    ctx.stroke();
  }
  for (const [index, direction] of compassNames.entries()) {
    const angle = north + index * Math.PI / 4;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.arc(0, 0, 232, angle - Math.PI / 8 - Math.PI / 2, angle + Math.PI / 8 - Math.PI / 2);
    ctx.closePath();
    ctx.fillStyle = index === guardian ? "#765f31" : index === selected ? "#41615a" : index % 2 ? "#243d3a" : "#2d4742";
    ctx.globalAlpha = uploadedRoom ? .34 : 1;
    ctx.fill();
    ctx.globalAlpha = 1;
    ctx.font = "24px " + getComputedStyle(roomCanvas).fontFamily;
    ctx.fillStyle = "#faf1df";
    ctx.fillText(direction, Math.sin(angle) * 205, -Math.cos(angle) * 205);
  }
  ctx.font = "17px " + getComputedStyle(roomCanvas).fontFamily;
  for (const [index, name] of mountainNames.entries()) {
    const angle = north + index * Math.PI / 12;
    ctx.fillStyle = index === 0 ? "#ffb07a" : "#e4c28b";
    ctx.fillText(name, Math.sin(angle) * 263, -Math.cos(angle) * 263);
  }
  ctx.fillStyle = "#ffb07a";
  ctx.fillText("▲", Math.sin(north) * 304, -Math.cos(north) * 304);
  ctx.restore();
  if (!uploadedRoom) drawRoomPreset(ctx);
  ctx.beginPath();
  ctx.arc(320, 320, 5, 0, Math.PI * 2);
  ctx.fillStyle = "#f28155";
  ctx.fill();
  const palace = ["坎", "艮", "震", "巽", "离", "坤", "兑", "乾"][selected];
  const star = ["六白", "四绿", "八白", "九紫", "五黄", "七赤", "三碧", "二黑"][selected];
  byId("palace-title").textContent = palace + "宫 · " + compassNames[selected] + " · " + star;
  const guidance = ["清理通道，保持出入顺手。", "留一处安静的位置阅读或整理笔记。", "整理常用物品，让采光和取用都更方便。", "留出明亮整洁的桌面，方便学习和工作。", "以安静整洁为主，保持通行顺畅。", "收好尖锐工具，避免堆积杂物。", "减少噪声来源，留出交流和走动的空间。", "留意通风和光线，保持角落干爽。"][selected];
  byId("room-reading").textContent = guidance + (guardian >= 0
    ? "金色扇区为你的守护方位" + planGuardian.direction + "方。"
    : "完成本命星垣测算后，罗盘会标出你的守护方位。");
}

function drawRoomPreset(ctx) {
  const [outline, furniture] = rooms[roomIndex];
  ctx.strokeStyle = "#f4dab1";
  ctx.lineWidth = 3;
  ctx.strokeRect(...outline);
  ctx.lineWidth = 1;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "19px " + getComputedStyle(roomCanvas).fontFamily;
  for (const [x, y, width, height, label] of furniture) {
    ctx.fillStyle = "#162a24";
    ctx.fillRect(x, y, width, height);
    ctx.strokeRect(x, y, width, height);
    ctx.fillStyle = "#f4dab1";
    ctx.fillText(label, x + width / 2, y + height / 2);
  }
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
  const dx = event.clientX - box.left - box.width / 2;
  const dy = event.clientY - box.top - box.height / 2;
  if (Math.hypot(dx, dy) < 8) return;
  roomBearing.value = sectorIndex(normalizeBearing(Math.atan2(dx, -dy) * 180 / Math.PI - northOffset), 8);
  drawRoomCompass();
});
northSlider.addEventListener("input", () => {
  northOffset = Number(northSlider.value);
  byId("north-value").value = northOffset + "°";
  drawRoomCompass();
});

const practiceTabs = [...document.querySelectorAll("[data-practice]")];
for (const button of practiceTabs) {
  button.addEventListener("click", () => {
    setPressed(practiceTabs, button);
    for (const tab of practiceTabs) byId(tab.dataset.practice).hidden = tab !== button;
  });
}

const wishes = [
  ["考试上岸", "东南", "书桌朝东南角，桌面只留当前要读的资料。", "用一盏固定的台灯建立学习提示。", "保持书桌一角整洁，可放一盆文竹。"],
  ["搞钱旺财", "正东", "先清理动线上的纸箱和闲置物。", "将常用账本集中放在一个容易取用的位置。", "摆放小水景时勤换水，也可用空瓷瓶作装饰。"],
  ["求职事业", "正北", "给简历和作品集腾出固定的整理位置。", "背后是过道时，可用小屏风减少打扰。", "补一盏暖光灯，避免桌面昏暗。"],
  ["睡好觉", "西侧", "把床边的杂物和屏幕移出视线。", "临睡前调低灯光，保持通道畅通。", "若用线香，熄灭后再入睡，并保持通风。"],
];
const objects = [
  ["青瓷文昌灯", "木火相生之形", "书桌左前方", [0]],
  ["文竹小盆栽", "木之形", "书桌一角", [0]],
  ["桌面小水景", "水之形", "正东或正北", [1]],
  ["白瓷圆腹瓶", "金之形", "整洁稳固的台面", [1]],
  ["竹帘小屏风", "木之形", "座位背后或门冲处", [2]],
  ["暖光落地灯", "火之形", "座位侧后方", [2, 3]],
  ["天然线香", "火土之形", "通风处，远离易燃物", [3]],
  ["素色方陶罐", "土之形", "书桌右侧", [0, 1, 2, 3]],
];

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

createOptions(byId("wish-options"), wishes.map(([title]) => title), index => {
  const [, direction, ...steps] = wishes[index];
  byId("wish-direction").textContent = direction;
  byId("wish-steps").replaceChildren(...steps.map(step => {
    const item = document.createElement("li");
    item.textContent = step;
    return item;
  }));
});
createOptions(byId("object-options"), ["全部", ...wishes.map(([title]) => title)], index => {
  byId("object-list").replaceChildren(...objects.filter(([, , , tags]) => !index || tags.includes(index - 1))
    .map(([name, element, location]) => {
      const card = document.createElement("article");
      card.className = "object-card";
      const title = document.createElement("h3");
      title.textContent = name;
      const details = document.createElement("p");
      details.textContent = element + " · 建议摆放：" + location;
      card.append(title, details);
      return card;
    }));
});

const chart = byId("chart-canvas");
const chartArtwork = byId("star-visual");
const chartStatus = byId("chart-status");
const chartDownload = byId("download-chart");
let cloudPhase = .8;

function paintChartLine(ctx, value, y, size, color, weight = 400) {
  ctx.font = weight + " " + size + "px " + getComputedStyle(chart).fontFamily;
  ctx.fillStyle = color;
  ctx.textAlign = "left";
  const parts = value.split(inlineLatin);
  const widths = parts.map(part => ctx.measureText(part).width);
  let x = (chart.width - widths.reduce((sum, width) => sum + width, 0)) / 2;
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
  const boxHeight = 470;
  const x = (chart.width - boxWidth) / 2;
  const y = 150;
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
  const { name, direction, symbol } = planGuardian;
  const [year, month, day] = birthDate.split("-").map(Number);
  const starSubtitle = name === "房日兔" ? "东方明堂" : name[1] + "曜 · " + name[2];
  paintChartLine(ctx, "养元小筑 · URBAN MUSE", 110, 28, "#c9a45c");
  paintChartLine(ctx, name, 725, 90, "#ece3d0", 900);
  paintChartLine(ctx, symbol + " · " + starSubtitle, 788, 34, "#e78262", 650);
  paintChartLine(ctx, "生辰 " + year + " 年 " + month + " 月 " + day + " 日 · 值日星宿", 848, 28, "#e1d7c1");
  ctx.strokeStyle = "#c9a45c66";
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.moveTo(140, 900);
  ctx.lineTo(chart.width - 140, 900);
  ctx.stroke();
  paintChartLine(ctx, "守护方位 · " + direction + "方", 954, 31, "#d7b677", 650);
  paintChartLine(ctx, "命卦 " + starGua.name + starGua.number + "（" + starGua.polarity + " · " + starGua.group + "）· 吉方 " +
    starGua.directions.join(" "), 1004, 25, "#e1d7c1");
  paintChartLine(ctx, "2026 丙午流年 · 文化参考 人事为本", 1110, 22, "#bcaf99");
  paintChartLine(ctx, "URBAN MUSE 能量家居 · 深圳湾万象城 / 平安金融中心", 1145, 22, "#c9a45c");
  chart.setAttribute("aria-label", name + "养元画笺，守护方位" + direction + "方，布置参考" + starGua.directions.join("、"));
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
