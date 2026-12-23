import { useEffect, useRef } from "react";

import {
  usePrefersReducedMotion,
} from "../lib/hooks";

type Props = {
  text: string;
  className?: string;
  rows?: number;
};

const FONT =
  '800 170px "Unbounded Variable", "Arial Black", sans-serif';

function makeDots(
  text: string,
  rows: number
) {
  const probe =
    document.createElement("canvas");

  const pen = probe.getContext("2d");

  if (!pen) return null;

  pen.font = FONT;

  const m = pen.measureText(text);

  const w =
    m.actualBoundingBoxLeft +
    m.actualBoundingBoxRight;

  const h =
    m.actualBoundingBoxAscent +
    m.actualBoundingBoxDescent;

  if (!w || !h) return null;

  const cols = Math.max(
    1,
    Math.round((rows * w) / h)
  );

  probe.width = cols * 3;

  probe.height = rows * 3;

  pen.font = FONT;

  pen.scale(
    probe.width / w,
    probe.height / h
  );

  pen.fillText(
    text,
    m.actualBoundingBoxLeft,
    m.actualBoundingBoxAscent
  );

  const pixels = pen.getImageData(
    0,
    0,
    probe.width,
    probe.height
  ).data;

  const dots = [];

  for (let row = 0; row < rows; row++) {
    for (let col = 0; col < cols; col++) {
      let ink = 0;

      for (let y = 0; y < 3; y++) {
        for (let x = 0; x < 3; x++) {
          const i =
            (row * 3 + y) *
              probe.width +
            col * 3 +
            x;

          ink += pixels[i * 4 + 3];
        }
      }

      if (ink < 255 * 4) continue;

      const angle =
        Math.random() * Math.PI * 2;

      const radius =
        4 + Math.random() * 19;

      dots.push({
        col,
        row,

        dx:
          Math.cos(angle) *
          radius,

        dy:
          Math.sin(angle) *
            radius *
            0.7 -
          3,

        delay:
          (col / cols) * 390 +
          Math.random() * 160,

        duration:
          360 + Math.random() * 280,

        accent:
          Math.random() < 0.055,

        alpha:
          0.82 + Math.random() * 0.18,
      });
    }
  }

  return {
    dots,
    cols,
  };
}

export default function DotHeading({
  text,
  className = "",
  rows = 18,
}: Props) {
  const wrapRef =
    useRef<HTMLSpanElement>(null);

  const canvasRef =
    useRef<HTMLCanvasElement>(null);

  const reduced =
    usePrefersReducedMotion();

  useEffect(() => {
    const wrap = wrapRef.current;

    const canvas = canvasRef.current;

    const ctx = canvas?.getContext("2d");

    if (!wrap || !canvas || !ctx) {
      return;
    }

    const count = Math.max(
      6,
      Math.min(48, Math.round(rows))
    );

    let grid: ReturnType<
      typeof makeDots
    > = null;

    let active = false;

    let disposed = false;

    let start = 0;

    let frame = 0;

    let timer = 0;

    let cell = 0;

    let width = 0;

    let height = 0;

    const stop = () => {
      cancelAnimationFrame(frame);

      window.clearTimeout(timer);

      frame = 0;

      timer = 0;
    };

    const draw = (now: number) => {
      if (
        !active ||
        !grid ||
        !cell ||
        disposed
      ) {
        return;
      }

      const elapsed = reduced
        ? 1200
        : Math.max(0, now - start);

      const settled =
        elapsed >= 1200;

      ctx.clearRect(
        0,
        0,
        width,
        height
      );

      for (const dot of grid.dots) {
        const t = Math.min(
          1,
          (elapsed - dot.delay) /
            dot.duration
        );

        if (t <= 0) continue;

        const drift =
          (1 - t) ** 3;

        const size =
          cell *
          0.85 *
          (1 - 0.7 * drift);

        const flash =
          settled &&
          !reduced &&
          dot.accent &&
          Math.random() < 0.16;

        const x =
          (dot.col +
            0.5 +
            dot.dx * drift) *
          cell;

        const y =
          (dot.row +
            0.5 +
            dot.dy * drift) *
          cell;

        ctx.globalAlpha =
          dot.alpha *
          (1 - 0.75 * drift);

        ctx.fillStyle = flash
          ? "#ffffff"
          : dot.accent
            ? "#8fb5ff"
            : "#e8eef8";

        ctx.fillRect(
          x - size / 2,
          y - size / 2,
          size,
          size
        );
      }

      ctx.globalAlpha = 1;

      if (!settled) {
        frame =
          requestAnimationFrame(draw);
      } else if (!reduced) {
        timer = window.setTimeout(
          () => {
            frame =
              requestAnimationFrame(
                draw
              );
          },
          180
        );
      }
    };

    const layout = () => {
      if (!grid || disposed) return;

      const target = Math.min(
        128,

        Math.max(
          44,
          window.innerWidth * 0.083
        ),

        Math.max(
          40,
          window.innerHeight * 0.115
        )
      );

      cell = Math.min(
        target / count,
        wrap.clientWidth / grid.cols
      );

      if (!cell) return;

      width = cell * grid.cols;

      height = cell * count;

      const dpr = Math.min(
        2,
        window.devicePixelRatio || 1
      );

      canvas.width = Math.ceil(
        width * dpr
      );

      canvas.height = Math.ceil(
        height * dpr
      );

      canvas.style.width =
        width + "px";

      canvas.style.height =
        height + "px";

      ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
      );

      stop();

      if (active) {
        draw(performance.now());
      }
    };

    const observer =
      new IntersectionObserver(
        ([entry]) => {
          if (disposed) return;

          if (!entry.isIntersecting) {
            active = false;

            stop();

            ctx.clearRect(
              0,
              0,
              width,
              height
            );

            return;
          }

          if (
            active ||
            entry.intersectionRatio <
              0.15
          ) {
            return;
          }

          active = true;

          start = performance.now();

          draw(start);
        },
        {
          threshold: [0, 0.15],
        }
      );

    const resize =
      new ResizeObserver(layout);

    const init = async () => {
      await document.fonts
        .load(FONT, text)
        .catch(() => null);

      if (disposed) return;

      grid = makeDots(text, count);

      if (!grid) return;

      layout();

      observer.observe(canvas);

      resize.observe(wrap);

      window.addEventListener(
        "resize",
        layout
      );
    };

    void init();

    return () => {
      disposed = true;

      stop();

      observer.disconnect();

      resize.disconnect();

      window.removeEventListener(
        "resize",
        layout
      );
    };
  }, [text, rows, reduced]);

  return (
    <span
      ref={wrapRef}
      className={`dot-heading ${className}`}
      role="img"
      aria-label={text}
    >
      <canvas
        ref={canvasRef}
        className="dot-heading__canvas"
        aria-hidden="true"
      />
    </span>
  );
}