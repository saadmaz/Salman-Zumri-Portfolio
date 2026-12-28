"use client";

import { useRef, useState } from "react";
import { story } from "@/data/site";
import { clamp, useScrollFrame } from "@/lib/scroll";

const ROW = 100;
const HEIGHT = story.length * ROW;
/** Horizontal position of the line, 0 to 100, for a height given in rows. */
const lineX = (row: number) => 50 - 38 * Math.cos(row * Math.PI);

const PATH = Array.from({ length: story.length * 24 + 1 }, (_, i) => {
  const row = i / 24;
  return `${i ? "L" : "M"}${lineX(row).toFixed(2)} ${(row * ROW).toFixed(2)}`;
}).join("");

export function Experience() {
  const track = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(0);

  useScrollFrame(() => {
    const el = track.current;
    if (!el) return;
    const { top, height } = el.getBoundingClientRect();
    const progress = clamp((window.innerHeight * 0.62 - top) / height);
    el.style.setProperty("--p", String(progress));
    el.style.setProperty("--x", String(lineX(progress * story.length) / 100));
    setActive(Math.floor(progress * story.length - 0.12));
  });

  return (
    <section id="experience" className="experience" aria-label="Experience">
      <h2 className="huge wide">The story so far.</h2>
      <div className="track" ref={track}>
        <div className="track-line" aria-hidden>
          {["track-base", "track-ink"].map((name) => (
            <svg key={name} className={name} viewBox={`0 0 100 ${HEIGHT}`} preserveAspectRatio="none">
              <path d={PATH} fill="none" vectorEffect="non-scaling-stroke" />
            </svg>
          ))}
          <i className="track-dot" />
        </div>
        <ol>
          {story.map((item, i) => (
            <li key={item.title} data-active={i <= active}>
              <span>{item.when}</span>
              <h3 className="wide">{item.title}</h3>
              <p>{item.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
