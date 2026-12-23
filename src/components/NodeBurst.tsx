import { useLayoutEffect, useRef } from "react";

type Props = {
  color: string;
  direction: number;
};

const clamp = (n: number) =>
  Math.max(0, Math.min(1, n));

export default function NodeBurst({
  color,
  direction,
}: Props) {
  const ref =
    useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = ref.current;

    const host = canvas?.parentElement;

    const ctx = canvas?.getContext("2d");

    if (!canvas || !host || !ctx) return;

    const cards = Array.from(
      host.querySelectorAll<HTMLElement>(
        ".sys-node"
      )
    );

    if (!cards.length) return;

    const sign = direction < 0 ? -1 : 1;

    const wipes: Animation[] = [];

    let frame = 0;
    let started = false;
    let disposed = false;

    const start = () => {
      if (started || disposed) return;

      const w = host.clientWidth;
      const h = host.clientHeight;

      if (!w || !h) return;

      started = true;

      observer.disconnect();

      const dpr = Math.min(
        window.devicePixelRatio || 1,
        2
      );

      canvas.width = Math.round(w * dpr);

      canvas.height = Math.round(h * dpr);

      ctx.setTransform(
        dpr,
        0,
        0,
        dpr,
        0,
        0
      );

      const unit = w < 520 ? 9 : 7;

      const stagger = w < 520 ? 50 : 80;

      const order =
        sign > 0
          ? cards
          : [...cards].reverse();

      const tiles = order.flatMap(
        (card, index) => {
          const x = card.offsetLeft;

          const y = card.offsetTop;

          const width = card.offsetWidth;

          const height = card.offsetHeight;

          if (!width || !height) {
            return [];
          }

          const cols = Math.max(
            4,
            Math.round(width / unit)
          );

          const rows = Math.max(
            3,
            Math.round(height / unit)
          );

          const cellW = width / cols;

          const cellH = height / rows;

          const delay = index * stagger;

          const hidden =
            sign > 0
              ? "inset(0 100% 0 0)"
              : "inset(0 0 0 100%)";

          wipes.push(
            card.animate(
              [
                {
                  clipPath: hidden,
                },
                {
                  clipPath:
                    "inset(0 0 0 0)",
                },
              ],
              {
                delay: delay + 370,
                duration: 210,
                fill: "backwards",
              }
            )
          );

          return Array.from(
            {
              length: cols * rows,
            },
            (_, i) => {
              const col = i % cols;

              const row = Math.floor(
                i / cols
              );

              const edge =
                col === 0 ||
                row === 0 ||
                col === cols - 1 ||
                row === rows - 1;

              const u =
                (col + 0.5) / cols;

              const sweep =
                sign > 0 ? u : 1 - u;

              return {
                x:
                  x +
                  (col + 0.5) * cellW,

                y:
                  y +
                  (row + 0.5) * cellH,

                dx:
                  sign *
                  w *
                  (0.08 +
                    Math.random() * 0.28),

                dy:
                  (Math.random() - 0.5) *
                  h *
                  0.65,

                depth:
                  0.2 +
                  Math.random() * 0.45,

                size:
                  Math.min(
                    cellW,
                    cellH
                  ) * 0.83,

                alpha: edge
                  ? 0.95
                  : 0.18 +
                    Math.random() * 0.3,

                delay:
                  delay +
                  sweep * 210 +
                  Math.random() * 55,
              };
            }
          );
        }
      );

      const begin = performance.now();

      const end =
        (cards.length - 1) *
          stagger +
        735;

      const draw = (now: number) => {
        const elapsed = now - begin;

        ctx.clearRect(0, 0, w, h);

        if (elapsed >= end || disposed) {
          return;
        }

        ctx.fillStyle = color;

        for (const tile of tiles) {
          const age =
            elapsed - tile.delay;

          if (age <= 0 || age >= 460) {
            continue;
          }

          const p = clamp(age / 330);

          const travel =
            (1 - p) ** 3;

          const scale =
            1 /
            (1 - tile.depth * travel);

          const size =
            tile.size *
            (0.35 + p * 0.65) *
            scale;

          const x =
            tile.x +
            tile.dx *
              travel *
              scale;

          const y =
            tile.y +
            tile.dy *
              travel *
              scale;

          ctx.globalAlpha =
            tile.alpha *
            clamp(age / 85) *
            clamp((460 - age) / 130);

          ctx.fillRect(
            x - size / 2,
            y - size / 2,
            size,
            size
          );
        }

        frame =
          requestAnimationFrame(draw);
      };

      frame =
        requestAnimationFrame(draw);
    };

    const observer =
      new IntersectionObserver(
        ([entry]) => {
          if (entry?.isIntersecting) {
            start();
          }
        }
      );

    const rect =
      host.getBoundingClientRect();

    if (
      rect.bottom > 0 &&
      rect.top < window.innerHeight &&
      rect.height
    ) {
      start();
    }

    if (!started) {
      observer.observe(host);
    }

    return () => {
      disposed = true;

      observer.disconnect();

      cancelAnimationFrame(frame);

      wipes.forEach((wipe) =>
        wipe.cancel()
      );

      ctx.clearRect(
        0,
        0,
        canvas.width,
        canvas.height
      );
    };
  }, [color, direction]);

  return (
    <canvas
      ref={ref}
      className="node-burst"
      aria-hidden="true"
    />
  );
}