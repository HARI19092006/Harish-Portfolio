import { useEffect, useRef, useState } from "react";
import { ArrowDownRight, Menu, X } from "lucide-react";
import { chapters, profile } from "../data/portfolio";
import { lockScroll, ScrollTrigger, scrollToTarget } from "../lib/scroll";

export default function Navbar() {
  const [active, setActive] = useState<string>("");
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  useEffect(() => {
    const triggers = chapters.map((chapter) =>
      ScrollTrigger.create({
        trigger: `#${chapter.id}`,
        start: "top 50%",
        end: "bottom 50%",
        onToggle: (self) => {
          if (self.isActive) setActive(chapter.id);
        },
      }),
    );

    const first = ScrollTrigger.create({
      trigger: "#top",
      start: "top 50%",
      end: "bottom 50%",
      onToggle: (self) => {
        if (self.isActive) setActive("");
      },
    });

    const onScroll = () => setScrolled(window.scrollY > 32);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });

    return () => {
      triggers.forEach((t) => t.kill());
      first.kill();
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  useEffect(() => {
    lockScroll(open);
    if (!open) return;

    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("keydown", onKey);
      lockScroll(false);
    };
  }, [open]);

  const go = (target: string) => {
    setOpen(false);
    // let the menu start closing before scrolling
    window.setTimeout(() => scrollToTarget(target), open ? 120 : 0);
  };

  return (
    <header ref={headerRef} className={`site-header ${scrolled || open ? "is-scrolled" : ""}`}>
      <div className="site-header__inner">
        <a
          href="#top"
          className="logo-mark"
          aria-label={`${profile.initials} — ${profile.name}, back to top`}
          onClick={(e) => {
            e.preventDefault();
            go("#top");
          }}
        >
          <span className="logo-mark__text">{profile.initials}</span>
        </a>

        <nav className="nav-pill" aria-label="Chapters">
          {chapters.map((chapter) => (
            <a
              key={chapter.id}
              href={`#${chapter.id}`}
              className={`nav-pill__link ${active === chapter.id ? "is-active" : ""}`}
              aria-current={active === chapter.id ? "true" : undefined}
              onClick={(e) => {
                e.preventDefault();
                go(`#${chapter.id}`);
              }}
            >
              <span className="nav-pill__num">{chapter.number}</span>
              <span>{chapter.label}</span>
            </a>
          ))}
        </nav>

        <button type="button" className="channel-cta" onClick={() => go("#contact")} data-magnetic>
          <span className="channel-cta__icon" aria-hidden="true">
            <ArrowDownRight size={16} strokeWidth={2.2} />
          </span>
          <span>Open a channel</span>
        </button>

        <button
          type="button"
          className="menu-toggle"
          aria-label={open ? "Close menu" : "Open menu"}
          aria-expanded={open}
          aria-controls="mobile-menu"
          onClick={() => setOpen((v) => !v)}
        >
          {open ? <X size={20} /> : <Menu size={20} />}
        </button>
      </div>

      {/* Mobile menu */}
      <div
        id="mobile-menu"
        className={`mobile-menu ${open ? "is-open" : ""}`}
        aria-hidden={!open}
      >
        <div className="mobile-menu__grid" aria-hidden="true" />
        <nav aria-label="Mobile chapters" className="mobile-menu__nav">
          {chapters.map((chapter, i) => (
            <a
              key={chapter.id}
              href={`#${chapter.id}`}
              tabIndex={open ? 0 : -1}
              className={`mobile-menu__link ${active === chapter.id ? "is-active" : ""}`}
              style={{ transitionDelay: open ? `${120 + i * 60}ms` : "0ms" }}
              onClick={(e) => {
                e.preventDefault();
                go(`#${chapter.id}`);
              }}
            >
              <span className="mobile-menu__num">{chapter.number}</span>
              <span className="mobile-menu__label">{chapter.label}</span>
              <span className="mobile-menu__full">{chapter.full}</span>
            </a>
          ))}
        </nav>
        <div className="mobile-menu__foot">
          <button
            type="button"
            className="channel-cta channel-cta--wide"
            tabIndex={open ? 0 : -1}
            onClick={() => go("#contact")}
          >
            <span className="channel-cta__icon" aria-hidden="true">
              <ArrowDownRight size={16} strokeWidth={2.2} />
            </span>
            <span>Open a channel</span>
          </button>
          <p className="mobile-menu__meta">
            {profile.location} · {profile.versionShort}
          </p>
        </div>
      </div>
    </header>
  );
}
