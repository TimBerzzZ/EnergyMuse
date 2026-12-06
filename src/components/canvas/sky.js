export function createSky(coverSky) {
  const skyContext = coverSky.getContext("2d");
  if (!skyContext) return { setActive() {}, destroy() {} };
  const reducedSkyMotion = matchMedia("(prefers-reduced-motion: reduce)");
  let active = true;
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
  if (!active || document.hidden || reducedSkyMotion.matches) {
    cancelAnimationFrame(skyFrame);
    skyFrame = undefined;
    skyLastTime = undefined;
  } else if (skyFrame === undefined) {
    skyFrame = requestAnimationFrame(animateSky);
  }
}

const observer = new ResizeObserver(resizeSky);
observer.observe(coverSky);
document.addEventListener("visibilitychange", syncSkyAnimation);
reducedSkyMotion.addEventListener("change", syncSkyAnimation);
resizeSky();
syncSkyAnimation();

  return {
    setActive(value) { active = value; syncSkyAnimation(); },
    destroy() {
      cancelAnimationFrame(skyFrame);
      observer.disconnect();
      document.removeEventListener("visibilitychange", syncSkyAnimation);
      reducedSkyMotion.removeEventListener("change", syncSkyAnimation);
    },
  };
}
