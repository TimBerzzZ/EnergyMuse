import { useCallback, useEffect, useRef, useState } from "react";
import { readAbsoluteHeading, resolveDeviceHeading } from "../lib/device-heading.js";

export default function useDeviceHeading(active, updateRoomNorth) {
  const sessionRef = useRef(null);
  const [measuring, setMeasuring] = useState(false);
  const [reading, setReading] = useState(null);
  const [declination, setDeclination] = useState("");
  const [message, setMessage] = useState("");

  const stopDeviceHeading = useCallback((status = "") => {
    sessionRef.current?.abort();
    sessionRef.current = null;
    setMeasuring(false);
    setReading(null);
    setMessage(status);
  }, []);

  useEffect(() => {
    if (!active) {
      stopDeviceHeading();
      return;
    }
    const stop = () => stopDeviceHeading();
    const onVisibility = () => { if (document.hidden) stop(); };
    document.addEventListener("visibilitychange", onVisibility);
    window.addEventListener("pagehide", stop);
    return () => {
      document.removeEventListener("visibilitychange", onVisibility);
      window.removeEventListener("pagehide", stop);
      sessionRef.current?.abort();
      sessionRef.current = null;
    };
  }, [active, stopDeviceHeading]);

  const heading = reading && resolveDeviceHeading(reading.raw, reading.screenAngle, declination);
  const offset = heading?.northOffset;
  useEffect(() => {
    if (active && offset !== undefined && sessionRef.current) updateRoomNorth(offset);
  }, [active, offset, updateRoomNorth]);

  async function toggleMeasurement() {
    if (sessionRef.current) {
      stopDeviceHeading();
      return;
    }
    const orientation = window.DeviceOrientationEvent;
    if (!window.isSecureContext || !orientation) {
      stopDeviceHeading("此浏览器或连接无法测量朝向，请使用手动校准。");
      return;
    }

    const session = new AbortController();
    const { signal } = session;
    sessionRef.current = session;
    setMeasuring(true);
    setMessage("请将设备平放，正在读取朝向。");
    try {
      if (typeof orientation.requestPermission === "function") {
        const permission = await orientation.requestPermission(true);
        if (signal.aborted) return;
        if (permission !== "granted") {
          stopDeviceHeading("未取得朝向权限，请使用手动校准。");
          return;
        }
      }

      const screenOrientation = window.screen.orientation;
      let raw = null;
      const renderDeviceHeading = () => {
        if (raw === null) return;
        const screenAngle = screenOrientation?.angle ?? window.orientation ?? 0;
        const next = { raw, screenAngle };
        setReading(previous => previous?.raw === next.raw && previous.screenAngle === next.screenAngle
          ? previous : next);
      };
      const timeout = window.setTimeout(() => {
        stopDeviceHeading("未收到绝对朝向，请使用手动校准。");
      }, 6000);
      signal.addEventListener("abort", () => window.clearTimeout(timeout), { once: true });
      const onOrientation = event => {
        const next = readAbsoluteHeading(event);
        if (next === null) return;
        if (raw === null) {
          window.clearTimeout(timeout);
          setMessage("");
        }
        raw = next;
        renderDeviceHeading();
      };
      for (const type of ["deviceorientationabsolute", "deviceorientation"]) {
        window.addEventListener(type, onOrientation, { signal });
      }
      if (screenOrientation?.addEventListener) {
        screenOrientation.addEventListener("change", renderDeviceHeading, { signal });
      } else {
        window.addEventListener("orientationchange", renderDeviceHeading, { signal });
      }
    } catch {
      if (!signal.aborted) stopDeviceHeading("无法读取朝向，请使用手动校准。");
    }
  }

  return { measuring, heading, declination, setDeclination, message, toggleMeasurement, stopDeviceHeading };
}
