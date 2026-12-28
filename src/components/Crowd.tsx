"use client";

import { useEffect, useRef } from "react";
import { createCrowd } from "@/lib/crowd";

/** A busy street walking past Salman, who stands still in the middle. */
export function Crowd() {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current;
    const ctx = canvas?.getContext("2d");
    if (!canvas || !ctx) return;

    const crowd = createCrowd(ctx);
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    let request = 0;
    let last = 0;
    let visible = false;

    const loop = (ms: number) => {
      crowd.draw(ms / 1000, Math.min(0.05, (ms - last) / 1000));
      last = ms;
      request = requestAnimationFrame(loop);
    };
    const paint = () => {
      const style = getComputedStyle(document.documentElement);
      const read = (name: string) => style.getPropertyValue(name).trim();
      crowd.paint({ bg: read("--bg"), line: read("--line"), accent: read("--accent") });
      crowd.draw(last / 1000, 0);
    };
    const resize = () => {
      const ratio = Math.min(window.devicePixelRatio, 1.5);
      const { clientWidth: w, clientHeight: h } = canvas;
      if (!w || !h) return;
      canvas.width = Math.round(w * ratio);
      canvas.height = Math.round(h * ratio);
      ctx.setTransform(ratio, 0, 0, ratio, 0, 0);
      crowd.resize(w, h);
      crowd.draw(last / 1000, 0);
    };
    paint();
    resize();

    const size = new ResizeObserver(resize);
    size.observe(canvas);
    const theme = new MutationObserver(paint);
    theme.observe(document.documentElement, { attributeFilter: ["data-theme"] });
    const visibility = new IntersectionObserver(([entry]) => {
      if (still || visible === entry.isIntersecting) return;
      visible = entry.isIntersecting;
      cancelAnimationFrame(request);
      if (visible) request = requestAnimationFrame(loop);
    });
    visibility.observe(canvas);

    return () => {
      size.disconnect();
      theme.disconnect();
      visibility.disconnect();
      cancelAnimationFrame(request);
    };
  }, []);

  return (
    <div className="crowd" aria-hidden>
      <canvas ref={ref} />
      <svg viewBox="0 0 160 316" className="standing">
        <path d="M52 292q-16 4-18 18h40v-18zM108 292q16 4 18 18H86v-18z" fill="var(--accent)" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M52 164L48 296H76L80 200L84 296H112L108 164Z" fill="#3b5866" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M32 156q-2 14 6 16t10-14zM128 156q2 14-6 16t-10-14z" fill="#94583a" stroke="#111" strokeWidth="2.5" />
        <path d="M66 74Q40 80 36 104L30 158H50L50 186H110L110 158H130L124 104Q120 80 94 74Z" fill="#3a3c43" stroke="#111" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M52 126L80 134L108 126L109 176H51Z" fill="#7b7d86" />
        <path d="M51 108L80 116L109 108L108 126L80 134L52 126Z" fill="#191a1d" />
        <path d="M52 112L80 120L108 112" fill="none" stroke="var(--accent)" strokeWidth="4" />
        <path d="M54 112L50 158M106 112L110 158M31 152H50M110 152H129M51 178H109" fill="none" stroke="#191a1d" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M71 58H89V74L80 82L71 74Z" fill="#824b30" />
        <path d="M69 68Q58 74 60 84Q72 92 80 92Q88 92 100 84Q102 74 91 68Q90 78 80 80Q70 78 69 68Z" fill="#46484f" stroke="#111" strokeWidth="2" strokeLinejoin="round" />
        <path d="M80 92V186M72 90V108M88 90V108" stroke="#e9e9ec" strokeWidth="2" strokeLinecap="round" />
        <path d="M61 40q-6-2-5 4t6 6zM99 40q6-2 5 4t-6 6z" fill="#94583a" stroke="#111" strokeWidth="2" />
        <path d="M60 36Q60 16 80 16T100 36Q100 68 80 70Q60 68 60 36Z" fill="#94583a" stroke="#111" strokeWidth="2.5" />
        <path d="M61 46Q66 58 72 55Q80 51 88 55Q94 58 99 46Q98 69 80 70Q62 69 61 46Z" fill="#2c1a13" />
        <path d="M73 58.5Q80 63 87 58.5Q80 60 73 58.5Z" fill="#fff" stroke="#c98a78" strokeWidth="1.2" />
        <path d="M59 38Q52 14 68 11Q84 0 98 9Q108 16 101 38Q99 28 95 25Q80 27 68 23Q61 28 59 38Z" fill="#100d0d" />
        <path d="M65 33h10M85 33h10" stroke="#100d0d" strokeWidth="2.2" strokeLinecap="round" />
        <circle cx="70.5" cy="41" r="1.8" fill="#111" /><circle cx="89.5" cy="41" r="1.8" fill="#111" />
        <path d="M63 36.5h14v7q-1 4-5 4h-4q-4 0-5-4zM83 36.5h14v7q-1 4-5 4h-4q-4 0-5-4zM77 39h6M63 38l-3-1M97 38l3-1" fill="none" stroke="#0b0b0d" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    </div>
  );
}
