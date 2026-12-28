"use client";

import { useRef, useState } from "react";
import type { SkillGroup } from "@/data/site";
import { lockScroll } from "@/lib/scroll";
import { FallingFigure } from "./FallingFigure";

export type SkillCard = { name: string; group: SkillGroup; path: string | null; color: string };

/** Picks black or white text from the background's perceived brightness. */
function readableInk(hex: string) {
  const [r, g, b] = [1, 3, 5].map((i) => parseInt(hex.slice(i, i + 2), 16));
  return r * 0.299 + g * 0.587 + b * 0.114 > 150 ? "#111" : "#fff";
}

function Glyph({ path, name }: { path: string | null; name: string }) {
  if (!path)
    return (
      <span className="skill-letter wide" aria-hidden>
        {name[0]}
      </span>
    );
  return (
    <svg viewBox="0 0 24 24" aria-hidden>
      <path d={path} fill="currentColor" />
    </svg>
  );
}

const cardStyle = ({ color }: SkillCard) => ({ background: color, color: readableInk(color) });

export function Skills({ skills }: { skills: SkillCard[] }) {
  const dialog = useRef<HTMLDialogElement>(null);
  const [filter, setFilter] = useState<SkillGroup | "All">("All");
  const groups = ["All", ...new Set(skills.map((s) => s.group))] as const;

  const open = () => {
    dialog.current?.showModal();
    lockScroll(true);
  };

  return (
    <section id="skills" className="skills" aria-label="Skills">
      <div className="skills-stage">
        <div className="section-bar">
          <h2 className="caps">Things I am good at</h2>
          <span className="muted">({skills.length})</span>
        </div>
        <div className="shaft" aria-hidden>
          {Array.from({ length: 9 }, (_, i) => (
            <i key={i} />
          ))}
        </div>
        <FallingFigure />
        <button type="button" className="skills-all caps" onClick={open}>
          All skills <span aria-hidden>+</span>
        </button>
      </div>

      <ul className="skills-cards">
        {skills.map((skill) => (
          <li key={skill.name} style={cardStyle(skill)}>
            <Glyph {...skill} />
            {skill.name}
          </li>
        ))}
      </ul>

      <dialog
        ref={dialog}
        className="skills-dialog"
        aria-label="All skills"
        data-lenis-prevent
        onClose={() => lockScroll(false)}
        onClick={(e) => e.target === e.currentTarget && e.currentTarget.close()}
      >
        <div className="skills-panel">
          <div className="skills-filters">
            {groups.map((group) => (
              <button key={group} type="button" aria-pressed={group === filter} onClick={() => setFilter(group)}>
                {group}
              </button>
            ))}
            <button type="button" className="skills-close" aria-label="Close" onClick={() => dialog.current?.close()}>
              ×
            </button>
          </div>
          <ul className="skills-grid">
            {skills
              .filter((s) => filter === "All" || s.group === filter)
              .map((skill) => (
                <li key={skill.name}>
                  <span style={cardStyle(skill)}>
                    <Glyph {...skill} />
                  </span>
                  {skill.name}
                </li>
              ))}
          </ul>
        </div>
      </dialog>
    </section>
  );
}
