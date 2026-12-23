import { useEffect, useRef } from "react";

type FlowCanvasProps = {
  /** Zero-based project index — becomes the big dot-matrix number. */
  index: number;
  accent: string;
  reduced: boolean;
};

type Dot = {
  tx: number;
  ty: number;
  sx: number;
  sy: number;
  size: number;
  color: string;
  alpha: number;
  delay: number;
  dur: number;
  drift: number;
  phase: number;
  ambient: boolean;
};

function clamp01(v: number) {
  return Math.min(1, Math.max(0, v));
}

function easeOutCubic(t: number) {
  return 1 - Math.pow(1 - t, 3);
}

function hexToRgb(hex: string) {
  const clean = hex.replace("#", "");
  const full =
    clean.length === 3
      ? clean
          .split("")
          .map((c) => c + c)
          .join("")
      : clean;
  const num = parseInt(full, 16);
  if (Number.isNaN(num)) return "143, 181, 255";
  return `${(num >> 16) & 255}, ${(num >> 8) & 255}, ${num & 255}`;
}

/**
 * Dot-matrix canvas for the project stage: a giant pixel-digit backdrop
 * (the project number) that assembles from a scattered cloud on every
 * project change, surrounded by slowly drifting dust.
 */
export default function FlowCanvas({ index, accent, reduced }: FlowCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const host = canvas.parentElement;
    if (!host) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    let w = 0;
    let h = 0;
    let dpr = 1;
    let dots: Dot[] = [];
    let raf = 0;
    let startTime = 0;
    let visible = true;
    let disposed = false;
    let fontsReady = false;
    let resizeTimer = 0;

    const rgb = hexToRgb(accent);

    /* Deterministic PRNG so each project gets a consistent layout. */
    let seed = 1337 + index * 977;
    const rand = () => {
      seed = (seed * 1664525 + 1013904223) % 4294967296;
      return seed / 4294967296;
    };

    const build = () => {
      if (!w || !h) return;

      const next: Dot[] = [];
      const label = String(index + 1).padStart(2, "0");

      // 1 — rasterise the project number into a dot cloud
      const off = document.createElement("canvas");
      off.width = 720;
      off.height = 400;
      const octx = off.getContext("2d", { willReadFrequently: true });
      if (octx) {
        octx.font = '800 300px "Unbounded Variable", "Unbounded", "Arial Black", sans-serif';
        octx.textAlign = "center";
        octx.textBaseline = "middle";
        octx.fillStyle = "#fff";
        octx.fillText(label, 360, 200);

        const data = octx.getImageData(0, 0, 720, 400).data;
        let minX = 720;
        let maxX = 0;
        let minY = 400;
        let maxY = 0;
        for (let y = 0; y < 400; y++) {
          for (let x = 0; x < 720; x++) {
            if (data[(y * 720 + x) * 4 + 3] > 120) {
              if (x < minX) minX = x;
              if (x > maxX) maxX = x;
              if (y < minY) minY = y;
              if (y > maxY) maxY = y;
            }
          }
        }
        if (maxX > minX && maxY > minY) {
          const inkW = maxX - minX + 1;
          const inkH = maxY - minY + 1;
          const targetH = Math.min(h * 0.68, 440);
          const scale = targetH / inkH;
          const targetW = inkW * scale;
          const step = Math.max(5, Math.min(12, Math.sqrt((inkW * inkH) / 1500)));
          const ox = w / 2 - targetW / 2;
          const oy = h * 0.5 - targetH / 2;

          for (let y = minY; y <= maxY; y += step) {
            for (let x = minX; x <= maxX; x += step) {
              const sx = Math.min(719, Math.round(x + step / 2));
              const sy = Math.min(399, Math.round(y + step / 2));
              if (data[(sy * 720 + sx) * 4 + 3] < 110) continue;
              const tx = ox + (x - minX) * scale;
              const ty = oy + (y - minY) * scale;
              const size = Math.max(2.2, step * scale * 0.6);
              const r = rand();
              const angle = rand() * Math.PI * 2;
              const dist = 90 + rand() * 480;
              const isAccent = r < 0.2;
              next.push({
                tx,
                ty,
                sx: tx + Math.cos(angle) * dist,
                sy: ty + Math.sin(angle) * dist * 0.85,
                size,
                color: isAccent ? `rgb(${rgb})` : r < 0.55 ? "rgb(170, 196, 240)" : "rgb(104, 128, 168)",
                alpha: isAccent ? 0.72 + rand() * 0.24 : 0.5 + rand() * 0.34,
                delay: ((x - minX) / inkW) * 0.26 + rand() * 0.22,
                dur: 0.56 + rand() * 0.42,
                drift: 0.6 + rand() * 1.5,
                phase: rand() * Math.PI * 2,
                ambient: false,
              });
            }
          }
        }
      }

      // 2 — ambient dust floating around the stage
      const dustCount = w < 600 ? 34 : 64;
      for (let i = 0; i < dustCount; i++) {
        const tx = rand() * w;
        const ty = rand() * h;
        const isAccent = rand() < 0.28;
        next.push({
          tx,
          ty,
          sx: tx + (rand() - 0.5) * 70,
          sy: ty + (rand() - 0.5) * 70,
          size: 1.2 + rand() * 2,
          color: isAccent ? `rgb(${rgb})` : "rgb(150, 176, 218)",
          alpha: isAccent ? 0.45 + rand() * 0.3 : 0.16 + rand() * 0.24,
          delay: rand() * 0.35,
          dur: 0.7 + rand() * 0.5,
          drift: 0.25 + rand() * 0.45,
          phase: rand() * Math.PI * 2,
          ambient: true,
        });
      }

      dots = next;
      startTime = performance.now() / 1000;

      if (reduced) draw();
    };

    const draw = () => {
      if (!w || !h) return;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);
      const now = performance.now() / 1000;
      const elapsed = now - startTime;

      for (const dot of dots) {
        const local = clamp01((elapsed - dot.delay) / dot.dur);
        const e = reduced ? 1 : easeOutCubic(local);
        if (e <= 0) continue;

        const fx = dot.tx + Math.sin(now * dot.drift + dot.phase) * (dot.ambient ? 14 : 1.4);
        const fy = dot.ty + Math.cos(now * dot.drift * 0.8 + dot.phase) * (dot.ambient ? 12 : 1.2);
        const x = dot.sx + (fx - dot.sx) * e;
        const y = dot.sy + (fy - dot.sy) * e;
        const size = dot.size * (0.35 + 0.65 * e);

        ctx.globalAlpha = dot.alpha * (0.12 + 0.88 * e);
        ctx.fillStyle = dot.color;
        ctx.beginPath();
        ctx.roundRect(x - size / 2, y - size / 2, size, size, Math.min(2.4, size * 0.28));
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const frame = () => {
      raf = 0;
      draw();
      if (visible && !reduced && !disposed) raf = requestAnimationFrame(frame);
    };

    const schedule = () => {
      if (reduced || disposed) return;
      if (!raf && visible) raf = requestAnimationFrame(frame);
    };

    const resize = () => {
      const rect = host.getBoundingClientRect();
      const cw = Math.round(rect.width);
      const ch = Math.round(rect.height);
      if (!cw || !ch) return;
      w = cw;
      h = ch;
      dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = Math.round(cw * dpr);
      canvas.height = Math.round(ch * dpr);
      build();
      schedule();
    };

    resize();

    // Rebuild once the display font is ready so the digits use Unbounded.
    document.fonts
      .load('800 300px "Unbounded Variable"')
      .then(() => document.fonts.ready)
      .then(() => {
        if (disposed || fontsReady) return;
        fontsReady = true;
        build();
        schedule();
      })
      .catch(() => {
        /* system fallback is fine */
      });

    const resizeObserver = new ResizeObserver(() => {
      window.clearTimeout(resizeTimer);
      resizeTimer = window.setTimeout(resize, 120);
    });
    resizeObserver.observe(host);

    const intersectionObserver = new IntersectionObserver(
      (entries) => {
        visible = entries[0]?.isIntersecting ?? false;
        if (visible) schedule();
      },
      { threshold: 0.05 },
    );
    intersectionObserver.observe(host);

    schedule();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      window.clearTimeout(resizeTimer);
      resizeObserver.disconnect();
      intersectionObserver.disconnect();
      dots = [];
    };
  }, [accent, index, reduced]);

  return <canvas ref={canvasRef} className="schematic__voxels" aria-hidden="true" />;
}
