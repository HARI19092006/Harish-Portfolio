import { useEffect, useRef, useState, type CSSProperties } from "react";
import ChapterHead from "../components/ChapterHead";
import Finale from "../components/Finale";
import Release from "../components/Release";
import { certifications, hackathons, strengths } from "../data/portfolio";
import { scrollToTarget } from "../lib/scroll";

const RAIL_ITEMS = [
  { id: "certifications", label: "Certifications", tag: "CREDENTIALS" },
  { id: "hackathons", label: "Hackathons", tag: "BUILT FAST" },
  { id: "beyond", label: "Beyond the code", tag: "HUMAN" },
  { id: "contact", label: "Open a channel", tag: "CONTACT" },
] as const;

function revealStyle(index: number, accent?: string): CSSProperties {
  return { "--i": index, "--c": accent } as CSSProperties;
}

function NoteGlyph({ kind }: { kind: (typeof strengths)[number]["icon"] }) {
  const variant = { puzzle: "solve", bug: "debug", languages: "lang" }[kind];
  return (
    <svg className={`note__glyph note__glyph--${variant}`} viewBox="0 0 48 36" aria-hidden="true">
      {kind === "puzzle" ? (
        <>
          <path className="g-line" d="M8 27 C17 27 15 9 24 9 S32 20 40 9" />
          <circle className="g-a" cx="8" cy="27" r="3.2" />
          <circle className="g-b" cx="24" cy="9" r="3.2" />
          <circle className="g-c" cx="40" cy="9" r="3.2" />
        </>
      ) : kind === "bug" ? (
        <>
          <rect x="4" y="5" width="40" height="26" rx="4" />
          <path d="M4 12 H44" />
          <circle className="g-a" cx="9" cy="8.5" r="1.1" />
          <circle className="g-b" cx="13" cy="8.5" r="1.1" />
          <circle className="g-c" cx="17" cy="8.5" r="1.1" />
          <path className="g-line" d="M10 18 l4 3 -4 3" />
          <path className="g-line g-cursor" d="M17 24 h9" />
        </>
      ) : (
        <>
          <path d="M4 7 h25 a4 4 0 0 1 4 4 v9 a4 4 0 0 1 -4 4 H15 l-6 5 v-5 H6 a3 3 0 0 1 -3 -3 V10 a3 3 0 0 1 1 -3 Z" />
          <path className="g-back" d="M44 17 v10 a3 3 0 0 1 -3 3 h-1 v5 l-6 -5 H21 a3 3 0 0 1 -3 -3 v-1" />
          <circle className="g-a" cx="11" cy="15" r="1.5" />
          <circle className="g-b" cx="17" cy="15" r="1.5" />
          <circle className="g-c" cx="23" cy="15" r="1.5" />
        </>
      )}
    </svg>
  );
}

function ReleaseRail() {
  const railRef = useRef<HTMLOListElement>(null);
  const [active, setActive] = useState(0);

  useEffect(() => {
    const rail = railRef.current;
    if (!rail) return;
    const panels = RAIL_ITEMS.map(({ id }) => document.getElementById(id));
    let frame = 0;

    const update = () => {
      frame = 0;
      const tops = panels.map((panel) => panel?.getBoundingClientRect().top ?? Infinity);
      const marker = window.innerHeight * 0.46 - 72;
      const atBottom = window.scrollY + window.innerHeight >= document.documentElement.scrollHeight - 2;
      let index = 0;
      tops.forEach((top, i) => {
        if (top <= marker) index = i;
      });
      const last = tops.length - 1;
      const distance = Math.max(1, tops[last] - tops[0]);
      const progress = Math.min(1, Math.max(0, (marker - tops[0]) / distance));
      rail.style.setProperty("--p", atBottom ? "1" : progress.toFixed(4));
      setActive(atBottom ? last : index);
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };
    update();
    window.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", schedule);
      window.removeEventListener("resize", schedule);
    };
  }, []);

  return (
    <aside className="evolve__rail" aria-label="Releases">
      <ol ref={railRef} className="vrail">
        {RAIL_ITEMS.map((item, i) => (
          <li key={item.id} className={`vrail__item ${i === active ? "is-active" : i < active ? "is-past" : ""}`}>
            <button
              className="vrail__btn"
              type="button"
              aria-current={i === active ? "location" : undefined}
              aria-controls={item.id}
              onClick={() => scrollToTarget(`#${item.id}`, -72)}
            >
              <span className="vrail__node" aria-hidden="true" />
              <span className="vrail__label">{item.label}</span>
              <span className="hud-label vrail__tag">{item.tag}</span>
            </button>
          </li>
        ))}
      </ol>
    </aside>
  );
}

export default function Evolve() {
  const completed = certifications.filter((cert) => cert.state === "done").length;

  return (
    <section id="evolve" className="evolve" aria-label="Chapter 04 - Evolve">
      <div className="evolve__head">
        <ChapterHead
          index="CHAPTER 04"
          label="ACHIEVEMENTS & CONTACT"
          heading="EVOLVE"
          caption="Every release, a more capable me."
        />
      </div>
      <div className="evolve__grid">
        <ReleaseRail />
        <div className="evolve__list">
          <Release id="certifications">
            <p className="release__tag hud-label rv" style={revealStyle(0)}>
              <span className="release__dot" aria-hidden="true" />
              <span>CERTIFICATIONS &middot; ALWAYS LEARNING</span>
              <span className="release__date">
                {certifications.length} LOGGED &middot; {completed} COMPLETED &middot; {certifications.length - completed} IN PROGRESS
              </span>
            </p>
            <h3 className="release__title rv" style={revealStyle(1)}>
              Always shipping<br />the next version.
            </h3>
            <p className="release__note rv" style={revealStyle(2)}>
              Courses and certifications I&rsquo;ve taken alongside my degree.
            </p>
            <ul className="certgrid rv" style={revealStyle(3)}>
              {certifications.map((cert, i) => (
                <li key={cert.title} className={`cert cert--${cert.state}`} style={revealStyle(i)}>
                  <div className="cert__bar">
                    <span className="hud-label cert__label">CREDENTIAL &middot; {String(i + 1).padStart(2, "0")}</span>
                    <span className="cert__status"><i aria-hidden="true" />{cert.status}</span>
                  </div>
                  <span className="cert__stamp" aria-hidden="true">
                    <b>{cert.stamp}</b><span>{cert.issuer}</span>
                  </span>
                  <h4 className="cert__title">{cert.title}</h4>
                  <p className="cert__issuer">{cert.issuer}</p>
                  <p className="cert__text">{cert.description}</p>
                  <ul className="cert__tags" aria-label="Topics">
                    {cert.tags.map((tag) => <li key={tag}>{tag}</li>)}
                  </ul>
                  {cert.state !== "done" && <div className="cert__progress" aria-hidden="true"><i /></div>}
                </li>
              ))}
            </ul>
          </Release>

          <Release id="hackathons">
            <p className="release__tag hud-label rv" style={revealStyle(0)}>
              <span className="release__dot" aria-hidden="true" />
              <span>HACKATHONS &middot; LEARNING BY BUILDING</span>
              <span className="release__date">SEP - OCT 2026</span>
            </p>
            <h3 className="release__title rv" style={revealStyle(1)}>
              Twenty-four hours.<br />One focused build.
            </h3>
            <ul className="hackgrid">
              {hackathons.map((event, i) => (
                <li key={event.name} className="hack rv" style={revealStyle(3 + i, event.accent)}>
                  <div className="hack__top">
                    <span className="hud-label hack__date">{event.date.toUpperCase()}</span>
                    <span className="org-tag org-tag--lg">PARTICIPANT</span>
                  </div>
                  <h4 className="hack__name">{event.name}</h4>
                  <p className="hack__org">{event.organiser}</p>
                  <p className="hack__text">{event.description}</p>
                  <ul className="hack__tags" aria-label="Highlights">
                    {event.tags.map((tag) => <li key={tag}>{tag}</li>)}
                  </ul>
                </li>
              ))}
            </ul>
          </Release>

          <Release id="beyond">
            <p className="release__tag hud-label rv" style={revealStyle(0)}>
              <span className="release__dot" aria-hidden="true" />
              <span>BEYOND THE CODE</span>
              <span className="release__date">SOFT SKILLS &middot; LANGUAGES</span>
            </p>
            <h3 className="release__title rv" style={revealStyle(1)}>
              The human behind<br />the build.
            </h3>
            <ul className="notes__grid">
              {strengths.map((note, i) => (
                <li key={note.title} className="note rv" style={revealStyle(3 + i)}>
                  <NoteGlyph kind={note.icon} />
                  <h4 className="note__title">{note.title}</h4>
                  <p className="note__text">{note.description}</p>
                  {"tags" in note && (
                    <ul className="note__tools" aria-label="Languages">
                      {note.tags.map((tag) => <li key={tag}>{tag}</li>)}
                    </ul>
                  )}
                </li>
              ))}
            </ul>
          </Release>

          <Finale />
        </div>
      </div>
    </section>
  );
}
