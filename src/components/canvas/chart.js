import { inlineLatin } from "../AlignedText";

function paintChartLine(ctx, value, y, size, color, weight = 400, centerX = ctx.canvas.width / 2) {
  const chart = ctx.canvas;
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

function paintChartFrame(ctx, cloudPhase) {
  const chart = ctx.canvas;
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

function paintChartArtwork(ctx, chartArtwork) {
  const chart = ctx.canvas;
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

export function drawStarChart(chart, chartArtwork, { planGuardian, starGua, birthDate, cloudPhase }) {
  if (!planGuardian || !chartArtwork) return { ready: false, description: "星宿画笺" };
  const ctx = chart.getContext("2d");
  if (!ctx) return { ready: false, description: "星宿画笺" };
  const ready = chartArtwork.complete && chartArtwork.naturalWidth > 0;
  const status = ready ? "" : chartArtwork.complete ? "四象图暂时无法加载，请重新测算后再试。" : "正在载入四象图…";
  paintChartFrame(ctx, cloudPhase);
  if (ready) paintChartArtwork(ctx, chartArtwork);
  const { name, direction, symbol, kw: starSubtitle, motto } = planGuardian;
  const [year, month, day] = birthDate.split("-").map(Number);
  paintChartLine(ctx, "养元小筑 · ENERGY MUSE", 101, 28, "#c9a45c");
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
  return { ready, status, description: motto ? description + "。" + motto : description };
}
