import Image from "next/image";
import { sharing } from "@/data/site";
import { CountUp } from "./CountUp";

export function Sharing() {
  return (
    <section className="sharing" aria-label="Sharing">
      <h2 className="huge wide">
        {sharing.headline.map((line) => (
          <span key={line}>{line}</span>
        ))}
      </h2>
      <p className="sharing-text">{sharing.text}</p>
      <dl className="stats">
        {sharing.stats.map(({ value, label }) => (
          <div key={label}>
            <dt>{label}</dt>
            <dd className="wide">
              <CountUp value={value} />
            </dd>
          </div>
        ))}
      </dl>
      <ul className="clips">
        {sharing.clips.map(({ title, text, href, photo, colors }) => (
          <li key={title} style={{ "--a": colors[0], "--b": colors[1] } as React.CSSProperties}>
            <a href={href} target="_blank" rel="noreferrer">
              <Image src={photo} alt="" fill sizes="(max-width: 820px) 92vw, 260px" />
              <h3 className="wide">{title}</h3>
              <span className="clip-play" aria-hidden>
                <svg viewBox="0 0 24 24" width="24" height="24">
                  <path d="M7 4.5v15l12.5-7.5z" fill="currentColor" />
                </svg>
              </span>
              <p>{text}</p>
              <span className="clip-link">View on Instagram ↗</span>
            </a>
          </li>
        ))}
      </ul>
    </section>
  );
}
