import {
  useLayoutEffect,
  useRef,
  type RefObject,
} from "react";

import type {
  Mission,
} from "../data/portfolio";

export type RadarArc = {
  r: number;
  from: number;
  to: number;
  label: number;
};

export const RADAR_ARCS: RadarArc[] = [
  {
    r: 0.95,
    from: 112,
    to: 168,
    label: 150,
  },
  {
    r: 0.78,
    from: 18,
    to: 62,
    label: 55,
  },
  {
    r: 0.58,
    from: -128,
    to: -78,
    label: -100,
  },
];

export type RadarGeo = {
  w: number;
  h: number;
  cx: number;
  cy: number;
  R: number;
  compact: boolean;
};

export type RadarState = {
  index: number;
  local: number;
};

type Props = {
  geo: RadarGeo;
  stateRef: RefObject<RadarState>;
  missions: Mission[];
  reduced: boolean;
};

export function computeRadarGeo(
  w: number,
  h: number
): RadarGeo {
  const compact =
    w <= 759 || w <= h * 1.25;

  const widePhone =
    w > h &&
    (
      h <= 500 ||
      (w <= 759 && w > h * 1.25)
    );

  return {
    w,
    h,
    compact,

    cx:
      w *
      (
        widePhone
          ? 0.27
          : compact
            ? 0.5
            : 0.43
      ),

    cy:
      h *
      (
        widePhone
          ? 0.67
          : compact
            ? 0.39
            : 0.48
      ),

    R: widePhone
      ? Math.min(w * 0.16, h * 0.24)
      : compact
        ? Math.min(w * 0.34, h * 0.15)
        : Math.min(w * 0.18, h * 0.31),
  };
}

export function polarPoint(
  cx: number,
  cy: number,
  r: number,
  deg: number
) {
  const a = deg * Math.PI / 180;

  return {
    x: cx + r * Math.cos(a),
    y: cy + r * Math.sin(a),
  };
}

const TAU = Math.PI * 2;

const clamp = (v: number) =>
  Math.max(0, Math.min(1, v));

function route(u: number) {
  return {
    x: 0.42 * Math.sin(2.1 * u),
    y: 0.23 * Math.cos(1.65 * u),
  };
}

export default function RadarCanvas({
  geo,
  stateRef,
  missions,
  reduced,
}: Props) {
  const ref =
    useRef<HTMLCanvasElement>(null);

  useLayoutEffect(() => {
    const canvas = ref.current;

    const stage =
      canvas?.parentElement;

    const ctx =
      canvas?.getContext("2d");

    const {
      w,
      h,
      cx,
      compact,
    } = geo;

    if (
      !canvas ||
      !ctx ||
      !stage ||
      !w ||
      !h ||
      !missions.length
    ) {
      return;
    }

    const dpr = Math.min(
      window.devicePixelRatio || 1,
      2,
      Math.sqrt(3000000 / (w * h))
    );

    canvas.width = Math.round(w * dpr);

    canvas.height = Math.round(h * dpr);

    ctx.setTransform(
      canvas.width / w,
      0,
      0,
      canvas.height / h,
      0,
      0
    );

    ctx.lineCap = "round";

    const labels = Array.from(
      stage.querySelectorAll<HTMLElement>(
        ".gate-label"
      )
    );

    const previous = labels.map(
      (el) => [
        el.style.transform,
        el.style.transformOrigin,
      ]
    );

    const left =
      stage.querySelector<HTMLElement>(
        ".explore__left"
      );

    const timeline =
      stage.querySelector<HTMLElement>(
        ".explore__timeline"
      );

    let cy = geo.cy;

    let radius = geo.R;

    let visible = false;

    let disposed = false;

    let frame = 0;

    let last = 0;

    let mouseX = 0;

    let mouseY = 0;

    let leanX = 0;

    let leanY = 0;

    const lastGate =
      missions.length - 1;

    const target = () => {
      const {
        index,
        local,
      } = stateRef.current;

      if (reduced) {
        return index;
      }

      return (
        index +
        clamp(local) *
          (
            index === lastGate
              ? 0.32
              : 1
          )
      );
    };

    let eye = target();

    let seed = 503;

    const random = () => {
      seed =
        (seed * 16807) %
        2147483647;

      return seed / 2147483647;
    };

    const stars = Array.from(
      {
        length: compact ? 190 : 480,
      },
      () => {
        const angle = random() * TAU;

        const distance =
          0.14 + random() * 3.3;

        return {
          x:
            Math.cos(angle) *
            distance,

          y:
            Math.sin(angle) *
            distance,

          z: random() * 5,

          size: 0.55 + random(),
        };
      }
    );

    const draw = (now: number) => {
      frame = 0;

      if (disposed || !visible) {
        return;
      }

      const dt = Math.max(
        0,
        Math.min(
          0.06,
          (now - last) / 1000
        )
      );

      last = now;

      const ease = reduced
        ? 1
        : 1 - Math.exp(-14 * dt);

      const delta = target() - eye;

      eye += delta * ease;

      leanX +=
        (mouseX - leanX) * ease;

      leanY +=
        (mouseY - leanY) * ease;

      const time = reduced
        ? 0
        : now / 1000;

      const speed = reduced
        ? 0
        : Math.max(
            -0.18,
            Math.min(0.18, delta)
          );

      const {
        index,
        local,
      } = stateRef.current;

      const origin = route(eye);

      const ox =
        origin.x + leanX * 0.085;

      const oy =
        origin.y + leanY * 0.065;

      const color =
        missions[index]?.accent ??
        "#8fb5ff";

      ctx.clearRect(0, 0, w, h);

      ctx.globalAlpha = 1;

      const halo =
        ctx.createRadialGradient(
          cx,
          cy,
          0,
          cx,
          cy,
          radius * 1.65
        );

      halo.addColorStop(0, color);

      halo.addColorStop(
        1,
        "transparent"
      );

      ctx.fillStyle = halo;

      ctx.globalAlpha = 0.12;

      ctx.fillRect(
        cx - radius * 2,
        cy - radius * 2,
        radius * 4,
        radius * 4
      );

      ctx.strokeStyle = "#bad7ff";

      ctx.fillStyle = "#bad7ff";

      for (const star of stars) {
        const z =
          0.2 +
          (
            (
              star.z -
              eye * 1.28
            ) % 5 +
            5
          ) % 5;

        const dx =
          (star.x - ox * 0.45) *
          radius *
          2.3;

        const dy =
          (star.y - oy * 0.45) *
          radius *
          2.3;

        const x = cx + dx / z;

        const y = cy + dy / z;

        if (
          x < 0 ||
          x > w ||
          y < 0 ||
          y > h
        ) {
          continue;
        }

        ctx.globalAlpha =
          clamp(
            (5.2 - z) * 0.14
          ) *
          (
            0.8 +
            0.2 *
              Math.sin(
                time + star.x * 50
              )
          );

        if (Math.abs(speed) < 0.008) {
          ctx.fillRect(
            x,
            y,
            star.size,
            star.size
          );
        } else {
          const tail =
            Math.max(
              0.16,
              z + speed
            );

          ctx.lineWidth = star.size;

          ctx.beginPath();

          ctx.moveTo(x, y);

          ctx.lineTo(
            cx + dx / tail,
            cy + dy / tail
          );

          ctx.stroke();
        }
      }

      ctx.fillStyle = color;

      const steps =
        compact ? 24 : 36;

      for (
        let j = Math.ceil(eye * steps);
        j <= missions.length * steps;
        j++
      ) {
        const u = j / steps;

        const z = (u - eye) * 1.28;

        if (z < 0.18 || z > 4.8) {
          continue;
        }

        const p = route(u);

        const size = Math.min(
          4,
          2.7 / z
        );

        const x =
          cx +
          radius *
            (p.x - ox) /
            z;

        const y =
          cy +
          radius *
            (p.y - oy) /
            z;

        ctx.globalAlpha =
          clamp(
            (4.8 - z) * 0.19
          ) *
          (
            0.64 +
            0.36 *
              Math.cos(
                j * 0.38 -
                time * 3
              )
          );

        ctx.fillRect(
          x - size / 2,
          y - size / 2,
          size,
          size
        );
      }

      for (
        let i = lastGate;
        i >= 0;
        i--
      ) {
        const u = i + 1;

        const z =
          (u - eye) * 1.28;

        if (
          z <= 0.27 ||
          z >= 5.2
        ) {
          continue;
        }

        const center = route(u);

        const active =
          i === index;

        const tint =
          missions[i].accent;

        const fade =
          clamp(
            (z - 0.27) / 0.36
          ) *
          clamp(
            (5.2 - z) / 3.9
          );

        const yaw =
          0.17 *
            Math.cos(u * 2.1) +
          leanX * 0.045;

        const pitch =
          0.11 *
            Math.sin(u * 1.65) +
          leanY * 0.035;

        const cosY =
          Math.cos(yaw);

        const sinY =
          Math.sin(yaw);

        const cosX =
          Math.cos(pitch);

        const sinX =
          Math.sin(pitch);

        const project = (
          a: number,
          r: number
        ) => {
          const x =
            r * Math.cos(a);

          const y =
            r * Math.sin(a);

          const depth =
            z -
            x * sinY +
            y * sinX * cosY;

          const scale =
            radius /
            Math.max(0.12, depth);

          return {
            x:
              cx +
              (
                center.x -
                ox +
                x * cosY +
                y * sinX * sinY
              ) *
                scale,

            y:
              cy +
              (
                center.y -
                oy +
                y * cosX
              ) *
                scale,
          };
        };

        const ring = (
          r: number,
          start: number,
          span: number,
          width: number,
          alpha: number
        ) => {
          const count = Math.max(
            4,
            Math.ceil(
              (compact ? 12 : 18) *
                span
            )
          );

          ctx.globalAlpha =
            fade * alpha;

          ctx.lineWidth = width;

          ctx.beginPath();

          for (
            let k = 0;
            k <= count;
            k++
          ) {
            const p = project(
              start +
                span * k / count,
              r
            );

            if (k === 0) {
              ctx.moveTo(p.x, p.y);
            } else {
              ctx.lineTo(p.x, p.y);
            }
          }

          ctx.stroke();
        };

        ctx.save();

        ctx.strokeStyle = tint;

        ctx.fillStyle = tint;

        const spin =
          time *
            (
              i % 2
                ? -0.12
                : 0.12
            ) +
          eye * 0.34;

        const thickness =
          Math.min(
            4,
            1 +
              radius /
                (z * 135)
          );

        ctx.setLineDash([1, 7]);

        ctx.lineDashOffset =
          -spin * 24;

        ring(
          1,
          0,
          TAU,
          1.2,
          0.62
        );

        ctx.setLineDash([]);

        ring(
          0.94,
          0,
          TAU,
          1,
          0.34
        );

        ctx.shadowColor = tint;

        ctx.shadowBlur =
          active ? 12 : 5;

        ring(
          0.89,
          0,
          TAU,
          thickness,
          active ? 0.86 : 0.64
        );

        ctx.shadowBlur = 0;

        for (let k = 0; k < 3; k++) {
          const start =
            spin +
            k * TAU / 3;

          ring(
            0.82,
            start,
            0.48,
            thickness + 1,
            0.94
          );

          ring(
            0.96,
            start + 0.6,
            0.95,
            1,
            0.52
          );
        }

        if (active) {
          const start =
            -Math.PI / 2;

          const progress =
            TAU * clamp(local);

          if (progress > 0) {
            ring(
              0.89,
              start,
              progress,
              thickness + 1,
              1
            );
          }

          const head = project(
            start + progress,
            0.89
          );

          ctx.globalAlpha = fade;

          ctx.fillStyle = "#ffffff";

          ctx.shadowBlur = 12;

          ctx.beginPath();

          ctx.arc(
            head.x,
            head.y,
            compact ? 3 : 4.5,
            0,
            TAU
          );

          ctx.fill();
        }

        ctx.restore();
      }

      if (!reduced) {
        frame =
          requestAnimationFrame(draw);
      }
    };

    const wake = () => {
      if (
        visible &&
        !disposed &&
        !frame
      ) {
        frame =
          requestAnimationFrame(draw);
      }
    };

    const layout = () => {
      if (
        !left ||
        !timeline ||
        !timeline.offsetHeight ||
        !labels.length
      ) {
        return;
      }

      const top =
        left.offsetTop +
        left.offsetHeight +
        12;

      const bottom =
        timeline.offsetTop - 16;

      const gap = 7;

      const sizes = labels.map(
        (el) => ({
          w: el.offsetWidth,
          h: el.offsetHeight,
        })
      );

      const height =
        Math.max(
          ...sizes.map((s) => s.h)
        );

      const stack =
        !compact &&
        top +
          (height + gap) *
            sizes.length <
          bottom;

      const width =
        sizes.reduce(
          (n, s) =>
            n + s.w + gap,
          -gap
        );

      const available =
        (
          compact
            ? w
            : w * 0.56
        ) -
        2 * left.offsetLeft;

      const scale =
        stack
          ? 1
          : clamp(
              available /
                Math.max(1, width)
            );

      let x =
        compact
          ? (w - width * scale) / 2
          : left.offsetLeft;

      let y =
        stack
          ? top
          : bottom - height * scale;

      if (compact) {
        cy = (top + y) / 2;

        radius = Math.max(
          32,
          Math.min(
            geo.R,
            (y - top) * 0.54
          )
        );
      }

      labels.forEach(
        (label, i) => {
          label.style.transformOrigin =
            "top left";

          label.style.transform =
            `translate3d(${x}px, ${y}px, 0) scale(${scale})`;

          if (stack) {
            y += sizes[i].h + gap;
          } else {
            x +=
              (sizes[i].w + gap) *
              scale;
          }
        }
      );

      wake();
    };

    const move = (e: PointerEvent) => {
      if (
        !visible ||
        e.pointerType !== "mouse"
      ) {
        return;
      }

      mouseX =
        2 * e.clientX / w - 1;

      mouseY =
        2 * e.clientY / h - 1;
    };

    const reset = () => {
      mouseX = 0;
      mouseY = 0;
    };

    const resize =
      new ResizeObserver(layout);

    if (left) {
      resize.observe(left);
    }

    if (timeline) {
      resize.observe(timeline);
    }

    labels.forEach((el) =>
      resize.observe(el)
    );

    layout();

    const observer =
      new IntersectionObserver(
        ([entry]) => {
          visible =
            entry.isIntersecting;

          if (visible) {
            eye = target();

            last = performance.now();

            wake();
          } else {
            cancelAnimationFrame(frame);

            frame = 0;

            reset();
          }
        }
      );

    observer.observe(canvas);

    if (reduced) {
      window.addEventListener(
        "scroll",
        wake,
        {
          passive: true,
        }
      );
    } else {
      stage.addEventListener(
        "pointermove",
        move
      );

      stage.addEventListener(
        "pointerleave",
        reset
      );
    }

    return () => {
      disposed = true;

      cancelAnimationFrame(frame);

      resize.disconnect();

      observer.disconnect();

      window.removeEventListener(
        "scroll",
        wake
      );

      stage.removeEventListener(
        "pointermove",
        move
      );

      stage.removeEventListener(
        "pointerleave",
        reset
      );

      labels.forEach((el, i) => {
        [
          el.style.transform,
          el.style.transformOrigin,
        ] = previous[i];
      });
    };
  }, [
    geo,
    missions,
    reduced,
    stateRef,
  ]);

  return (
    <canvas
      ref={ref}
      className="explore__canvas"
      aria-hidden="true"
    />
  );
}