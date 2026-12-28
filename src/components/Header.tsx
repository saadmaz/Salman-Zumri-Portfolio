"use client";

import { useEffect, useState } from "react";
import { nav, site } from "@/data/site";
import { lockScroll } from "@/lib/scroll";
import { Logo } from "./Logo";
import { RollText } from "./RollText";
import { ThemeToggle } from "./ThemeToggle";

export function Header() {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    // The menu is phone only: rotating or resizing past the breakpoint must release the scroll lock.
    const desktop = window.matchMedia("(min-width: 821px)");
    const onDesktop = () => setOpen(false);
    lockScroll(true);
    window.addEventListener("keydown", onKey);
    desktop.addEventListener("change", onDesktop);
    return () => {
      lockScroll(false);
      window.removeEventListener("keydown", onKey);
      desktop.removeEventListener("change", onDesktop);
    };
  }, [open]);

  // Unlock before the anchor scroll starts, otherwise the jump is ignored.
  const follow = () => {
    if (open) lockScroll(false);
    setOpen(false);
  };

  return (
    <header className="header" data-open={open}>
      <a href="#top" className="header-brand" aria-label={`${site.firstName} ${site.lastName}, back to top`} onClick={follow}>
        <Logo />
        <span className="muted">{site.role}</span>
      </a>
      <nav id="main-nav" className="header-nav" aria-label="Main">
        {nav.map(({ label, href }) => (
          <a key={href} href={href} className="roll-host" onClick={follow}>
            <RollText>{label}</RollText>
          </a>
        ))}
        <a href="#contact" className="phone-only" onClick={follow}>
          Contact
        </a>
      </nav>
      <ThemeToggle />
      <a href="#contact" className="pill header-contact roll-host" onClick={follow}>
        <RollText>Contact</RollText>
        <span className="pill-dot" aria-hidden>
          ↓
        </span>
      </a>
      <button
        type="button"
        className="menu-button"
        aria-expanded={open}
        aria-controls="main-nav"
        aria-label={open ? "Close menu" : "Open menu"}
        onClick={() => setOpen(!open)}
      >
        <i />
        <i />
      </button>
    </header>
  );
}
