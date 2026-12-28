import Image from "next/image";
import { site } from "@/data/site";
import { HeroFigure } from "./HeroFigure";
import { PointerTilt } from "./PointerTilt";
import { Ribbon } from "./Ribbon";

export function Hero() {
  return (
    <section id="top" className="hero">
      <p className="hero-tagline wide">
        {site.tagline.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </p>
      <h1 className="hero-name wide">
        <span>{site.firstName}</span> <span>{site.lastName}</span>
      </h1>
      <Ribbon />
      <div className="hero-figure">
        {site.portrait ? (
          <PointerTilt className="hero-photo">
            <Image
              src={site.portrait}
              alt={`${site.firstName} ${site.lastName}`}
              width={1024}
              height={1024}
              sizes="(max-width: 820px) 118vw, 76vh"
              preload
            />
          </PointerTilt>
        ) : (
          <HeroFigure />
        )}
      </div>
      <svg className="hero-badge" viewBox="0 0 120 120" aria-hidden>
        <defs>
          <path id="badge-ring" d="M60 60m-47 0a47 47 0 1 1 94 0a47 47 0 1 1-94 0" />
        </defs>
        <g className="spin">
          <text>
            <textPath href="#badge-ring" textLength="290">
              {site.badge.toUpperCase()}
            </textPath>
          </text>
        </g>
        <path d="M60 53v14M53 60h14" stroke="currentColor" strokeWidth="2" />
      </svg>
      <span className="hero-year caps">Portfolio © 2026</span>
    </section>
  );
}
