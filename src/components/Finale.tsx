import { useEffect, useRef, useState, type CSSProperties } from "react";
import { ArrowUpRight, Check, Copy, Download, FileText } from "lucide-react";
import { profile } from "../data/portfolio";
import Release from "./Release";
import { GithubIcon, LinkedinIcon } from "./BrandIcons";

type CopyState = "idle" | "copied" | "error";

async function writeClipboard(text: string) {
  if (navigator.clipboard && window.isSecureContext) {
    await navigator.clipboard.writeText(text);
    return;
  }
  // Fallback for non-secure contexts (e.g. testing over a LAN IP).
  const area = document.createElement("textarea");
  area.value = text;
  area.setAttribute("readonly", "");
  area.style.position = "fixed";
  area.style.top = "0";
  area.style.opacity = "0";
  document.body.appendChild(area);
  area.select();
  const ok = document.execCommand("copy");
  document.body.removeChild(area);
  if (!ok) throw new Error("Copy command was rejected");
}

/** Closing panel — the final "release": contact, links and footer. */
export default function Finale() {
  const [copyState, setCopyState] = useState<CopyState>("idle");
  const timerRef = useRef(0);

  useEffect(() => () => window.clearTimeout(timerRef.current), []);

  const copyEmail = async () => {
    try {
      await writeClipboard(profile.email);
      setCopyState("copied");
    } catch {
      setCopyState("error");
    }
    window.clearTimeout(timerRef.current);
    timerRef.current = window.setTimeout(() => setCopyState("idle"), 2200);
  };

  return (
    <Release id="contact" className="finale">
      <div className="finale__portrait rv" style={{ "--i": 0 } as CSSProperties}>
      <img
  className="finale__img"
  src="/hero/hk-visor.png"
  alt="Cyberpunk character wearing a black visor with blue lights"
  width={1122}
  height={1402}
  style={{
    objectPosition: "50% 50%",
  }}
  loading="lazy"
  decoding="async"
/>
        <span className="finale__ring" aria-hidden="true" />
      </div>

      <div className="finale__body">
        <p className="finale__kicker hud-label rv" style={{ "--i": 1 } as CSSProperties}>
          <span className="release__dot" aria-hidden="true" />
          <span>OPEN A CHANNEL</span>
        </p>

        <h3 className="finale__headline rv" style={{ "--i": 2 } as CSSProperties}>
          Let&rsquo;s build the
          <br />
          next version.
        </h3>

        <div className="finale__mail rv" style={{ "--i": 3 } as CSSProperties}>
          <a className="finale__email" href={`mailto:${profile.email}`}>
            <span>{profile.email}</span>
            <ArrowUpRight size={24} aria-hidden="true" />
          </a>
          <button
            type="button"
            className={`finale__copy-btn ${copyState === "copied" ? "is-copied" : ""} ${
              copyState === "error" ? "is-error" : ""
            }`}
            onClick={copyEmail}
            aria-label={`Copy email address ${profile.email} to clipboard`}
          >
            {copyState === "copied" ? (
              <Check size={14} aria-hidden="true" />
            ) : (
              <Copy size={13} aria-hidden="true" />
            )}
            <span aria-live="polite">
              {copyState === "copied" ? "Copied" : copyState === "error" ? "Copy failed" : "Copy"}
            </span>
          </button>
        </div>

        <ul className="finale__links rv" style={{ "--i": 4 } as CSSProperties}>
          <li>
            <a href={profile.socials.github} target="_blank" rel="noopener noreferrer">
              <GithubIcon size={16} />
              <span>GitHub</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </li>
          <li>
            <a href={profile.socials.linkedin} target="_blank" rel="noopener noreferrer">
              <LinkedinIcon size={16} />
              <span>LinkedIn</span>
              <ArrowUpRight size={14} aria-hidden="true" />
            </a>
          </li>
          <li>
            <a href={profile.resumeUrl} download={profile.resumeFileName} type="application/pdf">
              <FileText size={16} aria-hidden="true" />
              <span>Resume</span>
              <Download size={13} aria-hidden="true" />
              <span className="sr-only"> (PDF download)</span>
            </a>
          </li>
        </ul>

        <p className="finale__meta hud-label rv" style={{ "--i": 5 } as CSSProperties}>
          <span className="finale__meta-dot" aria-hidden="true" />
          <span>CHENNAI, INDIA · OPEN TO INTERNSHIPS &amp; FULL-TIME ROLES</span>
        </p>
      </div>

      <footer className="finale__footer">
        <span>© 2026 HARISH KUMAR V</span>
        <span>VERSION 1.0 — BUILT WITH REACT · GSAP · LENIS</span>
      </footer>
    </Release>
  );
}
