import { about, site } from "@/data/site";
import { AboutFigure } from "./AboutFigure";

export function About() {
  return (
    <section id="about" className="about" aria-label="About">
      <h2 className="about-headline wide">
        <span>{about.headline[0]}</span> <span>{about.headline[1]}</span>
      </h2>
      <div className="about-figure">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        {site.aboutPhoto ? <img src={site.aboutPhoto} alt={`${site.firstName} ${site.lastName}`} loading="lazy" /> : <AboutFigure />}
      </div>
      <p className="about-left">{about.left}</p>
      <p className="about-right">{about.right}</p>
    </section>
  );
}
