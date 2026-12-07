import { PALACE_DIR, STAR_LABEL, YEAR, flyingStars, qiOf, yearAvoids } from "../../lib/data";

export const compassNames = "北 东北 东 东南 南 西南 西 西北".split(" ");
const mountainNames = [..."子癸丑艮寅甲卯乙辰巽巳丙午丁未坤申庚酉辛戌乾亥壬"];
export const compassPalaces = Object.keys(PALACE_DIR).sort((a, b) => PALACE_DIR[a].deg - PALACE_DIR[b].deg);
export const yearStars = flyingStars(YEAR);
export const yearAvoidance = yearAvoids(YEAR);
const roomQiColors = {
  "qi-wang": "rgba(193,74,46,0.30)",
  "qi-sheng": "rgba(126,147,112,0.30)",
  "qi-sha": "rgba(30,30,30,0.42)",
  "qi-si": "rgba(74,107,118,0.30)",
  "qi-tui": "rgba(201,164,92,0.16)",
};

export const roomGuidance = [
  "清理通道，保持出入顺手。",
  "可以用来收纳，或留作安静的阅读角。如果光线偏暗，可以加一盏灯。",
  "整理常用物品，让采光和取用都更方便。",
  "留出明亮整洁的桌面，方便学习和工作。",
  "以安静整洁为主，保持通行畅通。",
  "收好尖锐工具，避免堆积杂物。",
  "减少噪声来源，留出交流和走动的空间。",
  "留意通风和光线，保持角落干爽。",
];
export function sectorIndex(bearing, count) {
  return Math.floor((bearing + 180 / count) / (360 / count)) % count;
}

const oneBedroomBlueprint = {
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
};

// Align the model's normalized point with the compass origin and preserve the image aspect ratio.
function drawUploadedRoom(ctx, uploadedRoom) {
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

function traceRoomSector(ctx, index, sectorRadius) {
  const angle = index * Math.PI / 4 - Math.PI / 2;
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.arc(0, 0, sectorRadius, angle - Math.PI / 8, angle + Math.PI / 8);
  ctx.closePath();
}

export function drawRoomCompass(roomCanvas, { selected, northOffset, roomPreset, uploadedRoom, guardianDirection }) {
  const ctx = roomCanvas.getContext("2d");
  if (!ctx) return;
  const compassRadius = roomCanvas.width * .46;
  const sectorRadius = compassRadius * .78;
  const guardian = compassNames.indexOf(guardianDirection);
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
  if (uploadedRoom) drawUploadedRoom(ctx, uploadedRoom);
  ctx.rotate(north);

  // Match the reference five-Qi palette, with a lighter overlay on uploaded plans.
  ctx.globalAlpha = uploadedRoom ? .72 : 1;
  for (const [index, palace] of compassPalaces.entries()) {
    traceRoomSector(ctx, index, sectorRadius);
    ctx.fillStyle = roomQiColors[qiOf(yearStars[palace], yearStars.中).cls];
    ctx.fill();
  }
  if (guardian >= 0) {
    traceRoomSector(ctx, guardian, sectorRadius);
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

  if (!uploadedRoom) drawRoomPreset(ctx, roomCanvas, roomPreset, compassRadius);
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
}

function drawRoomPreset(ctx, roomCanvas, roomPreset, compassRadius) {
  if (roomPreset.id === "onebed") {
    drawRoomBlueprint(ctx, roomCanvas, oneBedroomBlueprint);
    return;
  }

  // Use the reference scale, line weights and colors in fixed sheet coordinates.
  const { w, h, walls, rooms, furn, door } = roomPreset;
  const span = compassRadius * .66 * 1.7;
  const scale = Math.min(span / w, span / h);
  const x = value => (value - w / 2) * scale;
  const y = value => (value - h / 2) * scale;
  ctx.save();
  ctx.translate(roomCanvas.width / 2, roomCanvas.height / 2);
  ctx.strokeStyle = "rgba(236,227,208,0.9)";
  ctx.lineWidth = 3;
  ctx.strokeRect(x(0), y(0), w * scale, h * scale);
  ctx.strokeStyle = "rgba(236,227,208,0.55)";
  ctx.lineWidth = 1.5;
  for (const wall of walls) {
    ctx.beginPath();
    ctx.moveTo(x(wall.x1), y(wall.y1));
    ctx.lineTo(x(wall.x2), y(wall.y2));
    ctx.stroke();
  }

  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = Math.max(13, scale * .34) + "px sans-serif";
  ctx.fillStyle = "rgba(236,227,208,0.65)";
  for (const room of rooms) {
    if (room.label) ctx.fillText(room.label, x(room.x + room.w / 2), y(room.y + room.h / 2));
  }

  ctx.strokeStyle = "rgba(201,164,92,0.8)";
  ctx.fillStyle = "rgba(201,164,92,0.85)";
  ctx.font = Math.max(12, scale * .3) + "px sans-serif";
  for (const item of furn) {
    ctx.strokeRect(x(item.x), y(item.y), item.w * scale, item.h * scale);
    ctx.fillText(item.label, x(item.x + item.w / 2), y(item.y + item.h / 2));
  }
  if (door) {
    const doorX = x(door.x);
    const doorY = y(door.y);
    ctx.beginPath();
    ctx.arc(doorX, doorY, scale * .7, Math.PI, Math.PI * 1.5);
    ctx.strokeStyle = "rgba(126,147,112,0.9)";
    ctx.lineWidth = 2;
    ctx.stroke();
    ctx.fillStyle = "rgba(126,147,112,1)";
    ctx.fillText("门", doorX + scale * .45, doorY - scale * .5);
  }
  ctx.restore();
}

function drawRoomBlueprint(ctx, roomCanvas, { walls, glazing, doors, labels }) {
  ctx.strokeStyle = "#f4dab1";
  ctx.lineWidth = 3;
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = "19px " + getComputedStyle(roomCanvas).fontFamily;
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
