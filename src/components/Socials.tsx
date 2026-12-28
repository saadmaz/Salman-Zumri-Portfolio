import { site, socials } from "@/data/site";
import { RollText } from "./RollText";
import { SocialIcons } from "./SocialIcons";

export function Socials() {
  return (
    <section id="contact" className="contact" aria-label="Contact">
      <h2 className="huge wide">Let&apos;s work together.</h2>
      <a href={`mailto:${site.email}`} className="pill contact-mail roll-host">
        <RollText>{site.email}</RollText> ↗
      </a>
      <div className="socials">
        <SocialIcons />
        {socials.map(({ name, handle, href }) => (
          <a key={name} href={href} className="social-link roll-host" target="_blank" rel="noreferrer">
            <span data-icon />
            <strong className="wide">
              <RollText>{name}</RollText>
            </strong>
            <span className="muted">{handle}</span>
          </a>
        ))}
      </div>
    </section>
  );
}
