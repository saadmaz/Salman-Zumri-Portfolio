"use client";

import Link from "next/link";
import { useRef, useState } from "react";
import { projects } from "@/data/site";
import { scrollToY, stickyProgress, useScrollFrame } from "@/lib/scroll";
import { RollText } from "./RollText";
import { WorkRing } from "./WorkRing";

const last = projects.length - 1;
const pad = (n: number) => String(n).padStart(2, "0");

export function Work() {
  const section = useRef<HTMLElement>(null);
  const hint = useRef<HTMLSpanElement>(null);
  const position = useRef(0);
  const [active, setActive] = useState(0);
  const project = projects[active];

  useScrollFrame(() => {
    if (!section.current) return;
    const raw = stickyProgress(section.current) * last;
    const index = Math.round(raw);
    // Cubic easing around each stop, so a project lingers before the ring moves on.
    position.current = index + 4 * (raw - index) ** 3;
    setActive(index);
  });

  const goTo = (index: number) => {
    const el = section.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    scrollToY(top + (index / last) * (el.offsetHeight - window.innerHeight));
  };

  const moveHint = (e: React.PointerEvent<HTMLElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    hint.current?.style.setProperty("translate", `calc(${e.clientX - box.left}px - 50%) calc(${e.clientY - box.top}px - 50%)`);
  };

  return (
    <section id="work" ref={section} className="work" aria-label="Selected work" style={{ height: `${projects.length * 80 + 20}vh` }}>
      <div className="work-sticky">
        <div className="section-bar">
          <h2 className="caps">
            <i className="dot" /> Selected work
          </h2>
          <span className="wide">
            {pad(active + 1)} / {pad(projects.length)}
          </span>
        </div>

        <Link href={`/work/${project.slug}`} className="work-stage" onPointerMove={moveHint} aria-label={`Open ${project.name}`}>
          <WorkRing position={position} />
          <span ref={hint} className="work-hint" aria-hidden>
            Click to open <b>↗</b>
          </span>
        </Link>

        <div className="work-info" key={project.slug}>
          <div>
            <span className="muted caps">Project {pad(active + 1)}</span>
            <h3 className="work-title wide">
              <span className="sr-only">{project.name}</span>
              {[...project.name].map((char, i) => (
                <span key={i} aria-hidden style={{ "--i": i } as React.CSSProperties}>
                  <i>{char}</i>
                </span>
              ))}
            </h3>
          </div>
          <div className="work-meta">
            <p>{project.blurb}</p>
            <span className="muted caps">{project.stack.join("  /  ")}</span>
            <div className="row">
              <Link href={`/work/${project.slug}`} className="pill roll-host">
                <RollText>View project</RollText> →
              </Link>
              {project.github && (
                <a href={project.github} className="pill roll-host" target="_blank" rel="noreferrer">
                  <RollText>GitHub</RollText> ↗
                </a>
              )}
              {project.live && (
                <a href={project.live} className="pill roll-host" target="_blank" rel="noreferrer">
                  <RollText>Live site</RollText> ↗
                </a>
              )}
            </div>
          </div>
        </div>

        <nav className="work-nav caps" aria-label="Projects">
          {projects.map((p, i) => (
            <button key={p.slug} type="button" aria-current={i === active} onClick={() => goTo(i)}>
              <span className="wide">{pad(i + 1)}</span> <span>{p.name}</span>
            </button>
          ))}
        </nav>
      </div>
    </section>
  );
}
