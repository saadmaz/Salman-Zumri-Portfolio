import Image from "next/image";
import { about, site } from "@/data/site";
import { AboutFigure } from "./AboutFigure";
import { PointerTilt } from "./PointerTilt";

export function About() {
  return (
    <section id="about" className="about" aria-label="About">
      <h2 className="about-headline wide">
        <span>{about.headline[0]}</span> <span>{about.headline[1]}</span>
      </h2>
      <div className="about-figure">
        {site.aboutPhoto ? (
          <PointerTilt className="about-photo">
            <Image
              src={site.aboutPhoto}
              alt={`${site.firstName} ${site.lastName} holding two award trophies`}
              width={1120}
              height={1400}
              sizes="(max-width: 820px) 92vw, 400px"
            />
          </PointerTilt>
        ) : (
          <AboutFigure />
        )}
      </div>
      <p className="about-left">{about.left}</p>
      <p className="about-right">{about.right}</p>
    </section>
  );
}
