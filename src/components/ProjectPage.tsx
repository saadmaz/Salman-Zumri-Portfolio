"use client";

import Image from "next/image";
import Link from "next/link";
import { useRef, useState } from "react";
import { site, type Project } from "@/data/site";
import { clamp, stickyProgress, useScrollFrame } from "@/lib/scroll";
import { Logo } from "./Logo";
import { RollText } from "./RollText";

type Props = { project: Project; next: Project; index: number; total: number };

const pad = (n: number) => String(n).padStart(2, "0");

export function ProjectPage({ project, next, index, total }: Props) {
  const summary = useRef<HTMLParagraphElement>(null);
  const steps = useRef<HTMLElement>(null);
  const [active, setActive] = useState(0);
  const { features, colors } = project;
  const words = project.summary.split(" ");

  useScrollFrame(() => {
    if (summary.current) {
      const { top, height } = summary.current.getBoundingClientRect();
      const lit = clamp((window.innerHeight * 0.8 - top) / (height + window.innerHeight * 0.25));
      summary.current.style.setProperty("--lit", String(lit * (words.length + 4)));
    }
    if (steps.current) {
      const progress = stickyProgress(steps.current);
      steps.current.style.setProperty("--p", String(progress));
      setActive(Math.min(features.length - 1, Math.floor(progress * features.length)));
    }
  });

  return (
    <div className="project" style={{ "--c1": colors[0], "--c2": colors[1], "--c3": colors[2] } as React.CSSProperties}>
      <div className="project-backdrop" aria-hidden />
      <header className="project-header">
        <Link href="/" className="project-brand wide">
          <Logo /> {site.firstName} {site.lastName}
        </Link>
        <Link href="/#work" className="pill pill-lime roll-host">
          ← <RollText>All work</RollText>
        </Link>
      </header>

      <main>
        <section className="project-hero">
          <Image
            src={project.cover}
            alt={`${project.name} preview`}
            width={1600}
            height={1000}
            sizes="(max-width: 820px) 86vw, 34vw"
            priority
          />
          <h1 className="wide">{project.name}</h1>
          <div className="project-facts">
            <span className="caps">
              Project {pad(index + 1)} / {pad(total)}
              <br />
              {project.stack.join("  /  ")}
            </span>
            <p>{project.blurb}</p>
            <div className="row">
              {project.github && (
                <a href={project.github} className="pill pill-white roll-host" target="_blank" rel="noreferrer">
                  <RollText>GitHub</RollText> ↗
                </a>
              )}
              {project.live && (
                <a href={project.live} className="pill pill-white roll-host" target="_blank" rel="noreferrer">
                  <RollText>Live site</RollText> ↗
                </a>
              )}
            </div>
          </div>
        </section>

        <section className="project-summary">
          <p ref={summary} className="wide">
            {words.map((word, i) => (
              <span key={i} style={{ "--i": i } as React.CSSProperties}>
                {word}{" "}
              </span>
            ))}
          </p>
        </section>

        <section ref={steps} className="project-steps" style={{ height: `${features.length * 80 + 40}vh` }} aria-label="Features">
          <div className="project-steps-sticky">
            <ol>
              {features.map(({ title, text }, i) => (
                <li key={title} data-state={i === active ? "active" : i < active ? "past" : "next"}>
                  <span className="project-number wide" aria-hidden>
                    {i + 1}
                  </span>
                  <h2 className="wide">{title}</h2>
                  <p>{text}</p>
                </li>
              ))}
            </ol>
            <div className="project-cover">
              <Image src={project.cover} alt="" width={1600} height={1000} sizes="(max-width: 820px) 86vw, 50vw" />
            </div>
          </div>
        </section>
      </main>

      <Link href={`/work/${next.slug}`} className="project-next">
        <span className="caps">Next project</span>
        <strong className="wide">{next.name} →</strong>
        <span>{next.blurb}</span>
      </Link>
    </div>
  );
}
