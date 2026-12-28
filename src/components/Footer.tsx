import { footer, nav, site } from "@/data/site";
import { Crowd } from "./Crowd";
import { RollText } from "./RollText";

export function Footer() {
  return (
    <footer className="footer">
      <div className="footer-top">
        <p className="wide">
          {footer.headline.map((line) => (
            <span key={line}>{line}</span>
          ))}
        </p>
        <nav aria-label="Footer">
          {[...nav, { label: "Contact", href: "#contact" }].map(({ label, href }) => (
            <a key={href} href={href} className="roll-host">
              <RollText>{label}</RollText>
            </a>
          ))}
          <a href="#top" className="pill pill-accent roll-host">
            <RollText>Back to top</RollText> ↑
          </a>
        </nav>
      </div>
      <Crowd />
      <div className="footer-bottom caps">
        <span>
          © 2026 {site.firstName} {site.lastName}
        </span>
        <span>{site.tagline.join(" ").replace(/\.$/, "")}</span>
      </div>
    </footer>
  );
}
