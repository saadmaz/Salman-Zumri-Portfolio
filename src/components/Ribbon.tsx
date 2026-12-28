"use client";

import { useEffect, useRef } from "react";
import { site } from "@/data/site";
import { prefersReducedMotion } from "@/lib/scroll";

const PATH = "M-120 92C160 60 330 215 620 228S1010 150 1240 208S1560 300 1760 290";
const unit = site.ribbon
  .map((word) => `${word} • `)
  .join("")
  .toUpperCase();
const REPEAT = 5;

export function Ribbon() {
  const text = useRef<SVGTextPathElement>(null);

  useEffect(() => {
    const el = text.current;
    if (!el || prefersReducedMotion()) return;
    let length = 0;
    const measure = () => {
      length = el.getComputedTextLength() / REPEAT;
    };
    measure();
    document.fonts.ready.then(measure);
    let frame = 0;
    const tick = (ms: number) => {
      if (length) el.setAttribute("startOffset", String(((ms * 0.05) % length) - length));
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, []);

  return (
    <svg className="ribbon" viewBox="0 0 1600 380" preserveAspectRatio="xMidYMid slice" aria-hidden>
      <path id="ribbon-path" d={PATH} fill="none" stroke="var(--ink)" strokeWidth="50" />
      <text dy="9" className="ribbon-text">
        <textPath ref={text} href="#ribbon-path">
          {unit.repeat(REPEAT)}
        </textPath>
      </text>
    </svg>
  );
}
