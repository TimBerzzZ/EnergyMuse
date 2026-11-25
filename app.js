"use strict";

const groups = [
  ["东方青龙", "东", "角木蛟 亢金龙 氐土貉 房日兔 心月狐 尾火虎 箕水豹", [
    ["整体环境", "看东侧是否明亮整洁。若有杂乱或昏暗，可清理杂物或增加照明，保持区域清爽舒适。"],
    ["窗边光线", "早晨看东窗。若晨光直照床头，可调窗帘避免刺眼或影响睡眠。"],
    ["通道动线", "若东侧是玄关或通道，按出门路线走一遍。发现鞋柜杂物挡路时，及时移位或收纳，确保日常出入顺畅。"]
  ]],
  ["北方玄武", "北", "斗木獬 牛金牛 女土蝠 虚日鼠 危月燕 室火猪 壁水貐", [
    ["整体环境", "检查墙角和大件家具背后是否有潮气。平时保持通风，给家具背后留出空隙，让空气流通。"],
    ["阅读照明", "在平时读书的位置看看光线是否够用。较暗时补一盏局部灯，让书页更容易看清。"],
    ["通道动线", "走一遍北侧常用路线。把挡路的杂物收进柜子，方便日常通行。"]
  ]],
  ["西方白虎", "西", "奎木狼 娄金狗 胃土雉 昴日鸡 毕月乌 觜火猴 参水猿", [
    ["整体环境", "下午到西侧看看是否闷热。若窗边积热，可在室外较凉时通风，帮助散热。"],
    ["窗边光线", "坐到平常使用的位置，检查西晒是否晃眼。可调整座位或使用可调遮阳，减少眩光。"],
    ["通道动线", "检查窗边家具是否妨碍开窗或通行。适当移位，留出伸手开窗和走动的空间。"]
  ]],
  ["南方朱雀", "南", "井木犴 鬼金羊 柳土獐 星日马 张月鹿 翼火蛇 轸水蚓", [
    ["整体环境", "白天对比窗边和房间深处的亮度。较暗的常用区域可补灯，让活动区域看得清楚。"],
    ["窗边光线", "检查高柜或厚窗帘是否遮住主要进光口。挪开遮挡物或拉开帘子，让自然光进入房间。"],
    ["通道动线", "走一遍南侧常用路线。收好通道上的物品，留出日常走动的空间。"]
  ]]
];
const mansions = groups.flatMap(([symbol, direction, names, tips]) =>
  names.split(" ").map(name => ({ name, symbol, direction, tips }))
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
// Build the cover from the same ordered catalog as the date results.
function illustrationPath(name) {
  return name === "角木蛟" ? "jiaomujiao-mural-v2.png" : "star-art/" + encodeURIComponent(name) + ".png";
}

const poster = byId("cover-poster");
for (const [symbol, , names] of groups) {
  const group = document.createElement("section");
  group.className = "poster-group";
  const title = document.createElement("h2");
  title.textContent = symbol;
  const row = document.createElement("ul");
  for (const name of names.split(" ")) {
    const tile = document.createElement("li");
    const img = document.createElement("img");
    img.src = "poster-art/" + encodeURIComponent(name) + ".jpg";
    img.alt = "";
    img.width = 144;
    img.height = 216;
    const label = document.createElement("span");
    label.textContent = name;
    tile.append(img, label);
    row.append(tile);
  }
  group.append(title, row);
  poster.append(group);
}

let birthDate = "";
const dateDialog = byId("date-dialog");
const yearField = byId("year");
const monthField = byId("month");
const dayField = byId("day");
const dateFields = [yearField, monthField, dayField];

const dateError = byId("date-error");

byId("open-scroll").addEventListener("click", () => {
  const [year, month, day] = birthDate ? birthDate.split("-").map(Number) : ["", "", ""];
  yearField.value = year;
  monthField.value = month;
  dayField.value = day;
  clearDateError();
  dateDialog.showModal();
  yearField.focus();
});

function clearDateError() {
  dateError.hidden = true;
  for (const field of dateFields) field.removeAttribute("aria-invalid");
}

function showDateError(field, message) {
  dateError.textContent = message;
  dateError.hidden = false;
  field.setAttribute("aria-invalid", "true");
  field.focus();
}

for (const field of dateFields) field.addEventListener("input", clearDateError);

byId("cancel-date").addEventListener("click", () => dateDialog.close());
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
  // One confirmation closes the date dialog and opens the matching result.
  dateDialog.close();
  reveal(calculateMansion(birthDate), birthDate);
});

function showSection(id) {
  for (const section of document.querySelectorAll("main > section")) {
    section.hidden = section.id !== id;
  }
  byId(id).querySelector("h1").focus({ preventScroll: true });
  window.scrollTo(0, 0);
}

const storyActions = [byId("art-trigger"), byId("method-trigger")];

function setStoryNote(activeAction) {
  for (const action of storyActions) {
    const expanded = action === activeAction;
    action.setAttribute("aria-expanded", String(expanded));
    byId(action.getAttribute("aria-controls")).hidden = !expanded;
  }
}

for (const action of storyActions) {
  action.addEventListener("click", () => {
    setStoryNote(action.getAttribute("aria-expanded") === "true" ? null : action);
  });
}

function reveal(mansion, date) {
  const { name, symbol, direction } = mansion;
  const result = byId("reveal");
  result.dataset.direction = direction;
  const directionLink = byId("result-direction");
  directionLink.textContent = direction + "方";
  directionLink.setAttribute("aria-label", "查看" + direction + "方建议");
  byId("guardian").textContent = name;
  byId("mansion").textContent = name[0] + "宿 · " + symbol;
  const resultContext = byId("result-context");
  if (date) {
    const dateLabel = document.createElement("time");
    dateLabel.className = "result-date";
    dateLabel.dateTime = date;
    dateLabel.textContent = date;
    resultContext.replaceChildren(dateLabel, " · 出生值日宿");
  } else {
    resultContext.textContent = "角木蛟插画样卡";
  }
  const portrait = byId("portrait");
  const art = byId("art");
  const isJiaomu = name === "角木蛟";
  portrait.dataset.mark = name[0];
  // Recover with the original portrait if the transparent asset cannot be loaded.
  portrait.classList.add("with-art", "with-cutout");
  art.hidden = false;
  art.alt = name + "的敦煌壁画风插画，参考府城玉皇庙彩塑";
  art.onerror = () => {
    portrait.classList.remove("with-cutout");
    art.onerror = () => {
      art.hidden = true;
      portrait.classList.remove("with-art");
    };
    art.src = illustrationPath(name);
  };
  art.src = "star-cutouts/" + encodeURIComponent(name) + ".png";
  byId("story-title").textContent = "星神小传 · " + name;
  byId("story-text").textContent = isJiaomu
    ? "角木蛟是角宿的人格化形象。角宿居东方青龙七宿之首，古人把它想作龙角，用它标识天区，也从它在春日黄昏升起的景象联想到「龙抬头」。在星宿信仰中，角木蛟代表角宿，与其余六位东方星神同列东宫。晋城府城玉皇庙保存了这位星神的彩塑。"
    : name + "是" + name[0] + "宿的人格化形象，名字由宿名、七曜和动物组成。古人以二十八宿标识天区，这位星神在传统造像中代表其所属星宿，与同方其余六宿合为" + symbol + "。";
  byId("art-trigger").hidden = !isJiaomu;
  setStoryNote(null);
  // Tie the personal reading to the same dated mansion that produced the result.
  const mansionName = name[0] + "宿";
  byId("bond-text").textContent = date
    ? "你出生那天，轮到" + mansionName + "值日。" + name + "是这一宿的神灵形象，即与你相对应的守护神。"
    : "出生当天若逢" + mansionName + "值日，星宿画卷便会为你揭晓守护神" + name + "。";
  byId("bond-reflection").textContent = isJiaomu
    ? "角宿是青龙探出天际的第一双角。从这个「初露头角」的意象里，可以借一句给自己的提醒：有想做的事时，先迈出一小步。"
    : "借" + name + "的形象做一次自省：画中哪个神情或姿态让你想到自己？你可以把那一点留作今天的提醒。";
  renderDirection(mansion);
  showSection("reveal");
}

byId("reset").addEventListener("click", () => {
  clearPlanPreview();
  showSection("cover");
});
// Move focus with the in-page shortcut without retaining a stale URL fragment.
byId("result-direction").addEventListener("click", event => {
  event.preventDefault();
  const heading = byId("direction-title");
  heading.focus({ preventScroll: true });
  heading.scrollIntoView({ block: "start" });
});
// Render the matching direction alongside the guardian for every result.
function renderDirection({ name, symbol, direction, tips }) {
  planGuardian = { name, direction };
  byId("plan-direction").textContent = name + " · 守护方位" + direction + "方";
  byId("plan-next").textContent = "默认图上方为北。以太极点为参照，可在图上辨认守护方位" + direction + "侧。";
  byId("direction-title").textContent = "守护神方位 · " + direction + "方";
  byId("direction-guide").textContent =
    name + "属" + symbol + "，对应" + direction + "方。家里" + direction +
    "侧宜保持明亮、整洁、通风、顺手、舒适且无遮挡。从户型中心找出" + direction + "侧后，建议检查以下三点：";
  for (const marker of document.querySelectorAll(".compass span")) {
    marker.classList.toggle("active", marker.textContent === direction);
  }
  byId("tips").replaceChildren(...tips.map(([label, advice]) => {
    const item = document.createElement("li");
    const heading = document.createElement("strong");
    heading.textContent = label + "：";
    item.append(heading, advice);
    return item;
  }));
}

const planFile = byId("plan-file");
const planImage = byId("plan-image");
const planError = byId("plan-error");
let planUrl;
let planRequest;
let planGuardian;
let planGeometry;
let sectorCount = 8;
let selectedBearing;
const planOverlay = byId("plan-overlay");
const compassNames = "北 东北 东 东南 南 西南 西 西北".split(" ");
const mountainNames = [..."子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬"];
const modeButtons = [...document.querySelectorAll("#plan-modes button")];


// Abort stale recognition and release the preview when leaving the page.
function clearPlanPreview() {
  planRequest?.abort();
  byId("taiji-marker").hidden = true;
  planGeometry = undefined;
  for (const id of ["plan-modes", "plan-overlay", "plan-reading"]) byId(id).hidden = true;
  planImage.removeAttribute("src");
  if (planUrl) URL.revokeObjectURL(planUrl);
  planUrl = undefined;
  planError.hidden = true;
}

byId("choose-plan").addEventListener("click", () => planFile.click());
planFile.addEventListener("change", () => {
  const file = planFile.files[0];
  if (!file) return;
  // Reset the input so the same image can be selected again.
  planFile.value = "";
  clearPlanPreview();
  if (!["image/png", "image/jpeg", "image/webp"].includes(file.type)) {
    planError.textContent = "请选择 PNG、JPG 或 WebP 格式的户型图。";
    planError.hidden = false;
    return;
  }
  const url = URL.createObjectURL(file);
  planUrl = url;
  planImage.src = url;
  planImage.decode().then(() => {
    if (planUrl !== url) return;
    byId("plan-name").textContent = file.name;
    showSection("plan");
    locateTaiji(file, url);
  }).catch(() => {
    if (planUrl !== url) return;
    clearPlanPreview();
    planError.textContent = "这张图片无法打开，请重新选择。";
    planError.hidden = false;
  });
});

byId("back-to-guardian").addEventListener("click", () => {
  clearPlanPreview();
  showSection("reveal");
  byId("choose-plan").focus();
});

async function locateTaiji(file, previewUrl) {
  const status = byId("plan-status");
  const marker = byId("taiji-marker");
  const request = new AbortController();
  planRequest = request;
  status.textContent = "正在识别房屋外围并计算太极点…";
  try {
    const response = await fetch("/api/taiji", { method: "POST", body: file, signal: request.signal });
    const result = await response.json();
    if (!response.ok) throw new Error(result.error);
    if (previewUrl !== planUrl) return;
    // Coordinates are normalized to the original image with inference padding removed.
    marker.style.left = result.point.x * 100 + "%";
    marker.style.top = result.point.y * 100 + "%";
    marker.hidden = false;
    planGeometry = result;
    selectedBearing = compassNames.indexOf(planGuardian.direction) * 45;
    sectorCount = 8;
    for (const id of ["plan-modes", "plan-overlay", "plan-reading"]) byId(id).hidden = false;
    updatePlanSectors();
    status.textContent = "已标出识别轮廓内最大内接矩形的中心。";
  } catch (error) {
    if (previewUrl !== planUrl) return;
    status.textContent = error instanceof SyntaxError
      ? "当前预览未连接识别服务。"
      : (error.message || "户型识别未完成，请返回后重试。");
  }
}

// Measure bearings clockwise from the top of the actual image, in screen pixels.
function sectorIndex(bearing, count) {
  return Math.floor(bearing / (360 / count) + .5) % count;
}

function updatePlanSectors() {
  for (const button of modeButtons) {
    button.setAttribute("aria-pressed", String(Number(button.dataset.sectorCount) === sectorCount));
  }
  const direction = compassNames[sectorIndex(selectedBearing, 8)];
  const mountain = mountainNames[sectorIndex(selectedBearing, 24)];
  const guardianDirection = planGuardian.direction;
  byId("plan-reading-title").textContent = direction + "方" + (sectorCount === 24 ? " · " + mountain + "山" : "");
  byId("plan-reading-text").textContent = direction === guardianDirection
    ? "这里对应" + planGuardian.name + "的守护方位。可按图中实际空间检查采光、整洁和通行，再决定怎么调整。"
    : "这里属于" + direction + "方。金色区域仍标出" + planGuardian.name + "对应的" + guardianDirection + "方。";
  const group = groups.find(([, cardinal]) => cardinal === direction);
  byId("plan-reading-tips").replaceChildren(...(group?.[3] ?? []).map(([label, advice]) => {
    const item = document.createElement("li");
    const heading = document.createElement("strong");
    heading.textContent = label + "：";
    item.append(heading, advice);
    return item;
  }));
  drawPlanSectors();
}

function drawPlanSectors() {
  if (!planGeometry || planOverlay.hidden) return;
  const { width, height } = planOverlay.getBoundingClientRect();
  if (!width || !height) return;
  const scale = window.devicePixelRatio || 1;
  planOverlay.width = Math.round(width * scale);
  planOverlay.height = Math.round(height * scale);
  const ctx = planOverlay.getContext("2d");
  ctx.setTransform(scale, 0, 0, scale, 0, 0);
  const { point, outline } = planGeometry;
  const x = point.x * width;
  const y = point.y * height;
  const radius = Math.hypot(width, height);
  const step = Math.PI * 2 / sectorCount;
  const guardianIndex = compassNames.indexOf(planGuardian.direction);
  const selected = sectorIndex(selectedBearing, sectorCount);

  // Tint the inferred dwelling footprint only. Keep boundary lines on the original image.
  if (outline?.length >= 3) {
    ctx.save();
    ctx.beginPath();
    outline.forEach(([px, py], i) => {
      if (i === 0) ctx.moveTo(px * width, py * height);
      else ctx.lineTo(px * width, py * height);
    });
    ctx.closePath();
    ctx.clip();
    for (const [index, angle, color, isSelection] of [
      [guardianIndex, Math.PI / 4, "rgba(213, 155, 54, .36)"],
      [selected, step, "rgba(45, 105, 100, .24)", true],
    ]) {
      if (isSelection && directionMatchesGuardian()) continue;
      ctx.beginPath();
      ctx.moveTo(x, y);
      ctx.arc(x, y, radius, (index - .5) * angle - Math.PI / 2, (index + .5) * angle - Math.PI / 2);
      ctx.closePath();
      ctx.fillStyle = color;
      ctx.fill();
    }
    ctx.restore();
  }

  ctx.strokeStyle = "rgba(32, 57, 49, .58)";
  ctx.lineWidth = 1;
  ctx.font = "12px " + getComputedStyle(planOverlay).fontFamily;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  const labels = sectorCount === 8 ? compassNames : mountainNames;
  for (let i = 0; i < sectorCount; i++) {
    const boundary = (i - .5) * step;
    ctx.beginPath();
    ctx.moveTo(x, y);
    ctx.lineTo(x + Math.sin(boundary) * radius, y - Math.cos(boundary) * radius);
    ctx.stroke();
    const dx = Math.sin(i * step);
    const dy = -Math.cos(i * step);
    const edge = Math.min(
      dx > 0 ? (width - x) / dx : dx < 0 ? -x / dx : Infinity,
      dy > 0 ? (height - y) / dy : dy < 0 ? -y / dy : Infinity,
    );
    const labelRadius = edge * .73;
    if (labelRadius < 26) continue;
    const lx = x + dx * labelRadius;
    const ly = y + dy * labelRadius;
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#fff8e7";
    ctx.strokeText(labels[i], lx, ly);
    ctx.fillStyle = "#203931";
    ctx.fillText(labels[i], lx, ly);
    ctx.lineWidth = 1;
    ctx.strokeStyle = "rgba(32, 57, 49, .58)";
  }
}

function directionMatchesGuardian() {
  return sectorCount === 8 && compassNames[sectorIndex(selectedBearing, 8)] === planGuardian.direction;
}

for (const button of modeButtons) {
  button.addEventListener("click", () => {
    sectorCount = Number(button.dataset.sectorCount);
    updatePlanSectors();
  });
}

planOverlay.addEventListener("click", event => {
  if (!planGeometry) return;
  const box = planOverlay.getBoundingClientRect();
  const dx = event.clientX - box.left - planGeometry.point.x * box.width;
  const dy = event.clientY - box.top - planGeometry.point.y * box.height;
  if (Math.hypot(dx, dy) < 12) return;
  selectedBearing = (Math.atan2(dx, -dy) * 180 / Math.PI + 360) % 360;
  updatePlanSectors();
});

new ResizeObserver(drawPlanSectors).observe(planImage);
document.fonts.ready.then(drawPlanSectors);
