import type Lenis from "lenis";
import { useEffect, useRef } from "react";

let lenis: Lenis | null = null;

export const setLenis = (instance: Lenis | null) => {
  lenis = instance;
};

export function scrollToY(y: number) {
  if (lenis) lenis.scrollTo(y);
  else window.scrollTo(0, y);
}

export const lockScroll = (locked: boolean) => {
  if (locked) lenis?.stop();
  else lenis?.start();
  document.documentElement.style.overflow = locked ? "hidden" : "";
};

export const prefersReducedMotion = () =>
  window.matchMedia("(prefers-reduced-motion: reduce)").matches;

export const clamp = (v: number, min = 0, max = 1) => Math.min(max, Math.max(min, v));

/** 0 when the element's top reaches the top of the viewport, 1 when its bottom reaches the bottom. */
export function stickyProgress(el: HTMLElement) {
  const { top, height } = el.getBoundingClientRect();
  return clamp(-top / Math.max(1, height - window.innerHeight));
}

/** Runs `callback` once on mount, then at most once per frame while scrolling or resizing. */
export function useScrollFrame(callback: () => void) {
  const latest = useRef(callback);
  useEffect(() => {
    latest.current = callback;
  });
  useEffect(() => {
    let frame = 0;
    const queue = () => {
      frame ||= requestAnimationFrame(() => {
        frame = 0;
        latest.current();
      });
    };
    queue();
    window.addEventListener("scroll", queue, { passive: true });
    window.addEventListener("resize", queue);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", queue);
      window.removeEventListener("resize", queue);
    };
  }, []);
}
