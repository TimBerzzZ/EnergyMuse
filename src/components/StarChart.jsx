"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { drawStarChart } from "./canvas/chart";

export default function StarChart({ active, result, artworkRef, artworkVersion }) {
  const canvasRef = useRef(null);
  const mountedRef = useRef(false);
  const downloadIdRef = useRef(0);
  const downloadUrlsRef = useRef(new Map());
  const [cloudPhase, setCloudPhase] = useState(.8);
  const [painting, setPainting] = useState({ ready: false, status: "", description: "星宿画笺" });

  useEffect(() => {
    mountedRef.current = true;
    const downloadUrls = downloadUrlsRef.current;
    return () => {
      mountedRef.current = false;
      downloadIdRef.current += 1;
      for (const [url, timer] of downloadUrls) {
        window.clearTimeout(timer);
        URL.revokeObjectURL(url);
      }
      downloadUrls.clear();
    };
  }, []);

  const paint = useCallback(() => {
    if (!result || !canvasRef.current) return null;
    return drawStarChart(canvasRef.current, artworkRef.current, {
      planGuardian: result.guardian,
      starGua: result.chartGua,
      birthDate: result.date,
      cloudPhase,
    });
  }, [result, artworkRef, cloudPhase]);

  useEffect(() => {
    let current = true;
    const refresh = () => {
      if (!current) return;
      const next = paint();
      if (next) setPainting(next);
    };
    refresh();
    document.fonts.ready.then(refresh);
    return () => { current = false; };
  }, [paint, artworkVersion]);

  function downloadChart() {
    const next = paint();
    if (!next?.ready) {
      if (next) setPainting(next);
      return;
    }
    setPainting(next);
    const downloadId = ++downloadIdRef.current;
    const filename = "养元画笺-" + result.guardian.name + ".png";
    const showFailure = () => {
      if (mountedRef.current && downloadId === downloadIdRef.current) {
        setPainting({ ...next, status: "请通过项目预览地址打开页面后下载画笺。" });
      }
    };
    try {
      canvasRef.current.toBlob(blob => {
        // A newer click or an unmounted component supersedes an unfinished export.
        if (!mountedRef.current || downloadId !== downloadIdRef.current) return;
        if (!blob) {
          showFailure();
          return;
        }
        let url;
        let download;
        try {
          url = URL.createObjectURL(blob);
          download = document.createElement("a");
          download.href = url;
          download.download = filename;
          download.style.display = "none";
          document.body.appendChild(download);
          download.click();
          // Browsers can consume the Blob after click returns; retain its URL briefly.
          const timer = window.setTimeout(() => {
            URL.revokeObjectURL(url);
            downloadUrlsRef.current.delete(url);
          }, 60_000);
          downloadUrlsRef.current.set(url, timer);
        } catch {
          if (url) URL.revokeObjectURL(url);
          showFailure();
        } finally {
          download?.remove();
        }
      }, "image/png");
    } catch {
      showFailure();
    }
  }

  return <section id="star-chart" className="feature-page experience-page" aria-labelledby="chart-title" hidden={!active}>
    <h1 id="chart-title" tabIndex={-1}>养元画笺</h1>
    <p>生成你的专属星宿卡，发给同屋的室友，或者贴在工位上。</p>
    <div className="chart-tools">
      <canvas id="chart-canvas" ref={canvasRef} width="900" height="1200" role="img" aria-label={painting.description} />
      <p id="chart-status" role="status" hidden={!painting.status}>{painting.status}</p>
      <div className="chart-actions">
        <button type="button" id="download-chart" disabled={!painting.ready} onClick={downloadChart}>下载画笺</button>
        <button type="button" id="change-chart" onClick={() => setCloudPhase(value => value + 2.37)}>换一种云气</button>
      </div>
    </div>
  </section>;
}
