import { footer, site, socials } from "@/data/site";
import { FooterFigure } from "./FooterFigure";
import { RollText } from "./RollText";

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <p className="wide">{footer.headline.map((line) => <span key={line}>{line}</span>)}</p>
        <nav aria-label="Social profiles">
          {socials.map(({ name, href }) => (
            <a key={name} href={href} className="roll-host" target="_blank" rel="noreferrer"><RollText>{name}</RollText> ↗</a>
          ))}
        </nav>
      </div>
      <div className="footer-name" aria-hidden>
        <span>{site.firstName}</span>
        <FooterFigure />
        <span>{site.lastName}</span>
      </div>
      <div className="footer-bottom">
        <span>© 2026 {site.firstName} {site.lastName}</span>
        <a href="#top" className="roll-host"><RollText>Back to top</RollText> ↑</a>
      </div>
    </footer>
  );
}
