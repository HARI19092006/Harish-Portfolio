import { useEffect, useRef, useState } from "react";

type PreloaderProps = {
  onDone: () => void;
};

/** Short boot sequence shown before the hero assembles. */
export default function Preloader({ onDone }: PreloaderProps) {
  const [progress, setProgress] = useState(0);
  const [leaving, setLeaving] = useState(false);
  const doneRef = useRef(false);
  const onDoneRef = useRef(onDone);
  onDoneRef.current = onDone;

  useEffect(() => {
    const duration = 1250;
    const start = performance.now();
    let raf = 0;
    let finishTimer = 0;
    let removeTimer = 0;

    const tick = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));
      if (t < 1) {
        raf = requestAnimationFrame(tick);
      } else if (!doneRef.current) {
        doneRef.current = true;
        setLeaving(true);
        finishTimer = window.setTimeout(() => onDoneRef.current(), 620);
        removeTimer = window.setTimeout(() => {
          document.documentElement.classList.remove("is-booting");
        }, 700);
      }
    };

    raf = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(raf);
      window.clearTimeout(finishTimer);
      window.clearTimeout(removeTimer);
    };
  }, []);

  return (
    <div
      className={`preloader ${leaving ? "is-leaving" : ""}`}
      role="status"
      aria-live="polite"
      aria-label="Loading portfolio"
    >
      <div className="preloader__grid" aria-hidden="true" />
      <div className="preloader__top">
        <span className="preloader__brand">HARISH KUMAR V</span>
        <span className="preloader__ver">VERSION 1.0</span>
      </div>

      <div className="preloader__center">
        <div className="preloader__brackets" aria-hidden="true">
          <span />
          <span />
          <span />
          <span />
        </div>
        <p className="preloader__word">DECOMPILE</p>
        <div className="preloader__bar" aria-hidden="true">
          <span style={{ transform: `scaleX(${progress / 100})` }} />
        </div>
        <div className="preloader__meta">
          <span>ASSEMBLING INTERFACE</span>
          <span>{String(progress).padStart(3, "0")}%</span>
        </div>
      </div>

      <div className="preloader__bottom">
        <span>PORTFOLIO — 2026</span>
        <span>CHENNAI · IN</span>
      </div>
    </div>
  );
}
