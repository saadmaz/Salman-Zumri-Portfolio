"use client";

import { useEffect, useState } from "react";
import { site } from "@/data/site";
import { prefersReducedMotion } from "@/lib/scroll";
import { Logo } from "./Logo";

const DURATION = 1300;

// Survives client-side navigation, so the intro only plays on a full page load.
let played = false;

export function Loader() {
  const [value, setValue] = useState(0);
  const [state, setState] = useState<"counting" | "leaving" | "gone">(played ? "gone" : "counting");

  useEffect(() => {
    if (played) return;
    // Deep links and reduced motion skip straight to the content.
    const skip = prefersReducedMotion() || window.location.hash !== "";
    const start = performance.now();
    let frame = 0;
    let timer: ReturnType<typeof setTimeout>;
    const tick = () => {
      const t = skip ? 1 : Math.min(1, (performance.now() - start) / DURATION);
      setValue(Math.round((1 - (1 - t) ** 3) * 100));
      if (t < 1) {
        frame = requestAnimationFrame(tick);
        return;
      }
      played = true;
      setState(skip ? "gone" : "leaving");
      timer = setTimeout(() => setState("gone"), 900);
    };
    frame = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(timer);
    };
  }, []);

  if (state === "gone") return null;
  return (
    <div className="loader" data-state={state} aria-hidden>
      <div className="loader-top">
        <span className="loader-name">
          <Logo /> {site.firstName} {site.lastName}
        </span>
        <span className="muted caps">Portfolio ©2026</span>
      </div>
      <div className="loader-count wide">{String(value).padStart(3, "0")}</div>
      <div className="loader-line" style={{ transform: `scaleX(${value / 100})` }} />
    </div>
  );
}
