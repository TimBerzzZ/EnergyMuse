"use client";

import { useEffect, useRef } from "react";
import { createSky } from "./canvas/sky";

export default function CoverSky({ active }) {
  const canvasRef = useRef(null);
  const skyRef = useRef(null);

  useEffect(() => {
    const sky = createSky(canvasRef.current);
    skyRef.current = sky;
    return () => {
      sky.destroy();
      skyRef.current = null;
    };
  }, []);

  useEffect(() => skyRef.current?.setActive(active), [active]);

  return <div className="site-sky" aria-hidden="true"><canvas id="cover-sky" ref={canvasRef} /></div>;
}
