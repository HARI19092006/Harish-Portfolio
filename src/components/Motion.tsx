import {
  useLayoutEffect,
  useRef,
} from "react";

import {
  gsap,
  ScrollTrigger,
} from "../lib/scroll";

import {
  usePrefersReducedMotion,
} from "../lib/hooks";

import "../styles/motion.css";

const clamp = (n: number) =>
  Math.max(0, Math.min(1, n));

const glyphs = "01<>/_+#*";

export function Decode({
  value,
}: {
  value: string;
}) {
  const ref =
    useRef<HTMLSpanElement>(null);

  const reduced =
    usePrefersReducedMotion();

  useLayoutEffect(() => {
    const el = ref.current;

    if (!el || reduced) return;

    const letters = Array.from(value);

    const start = performance.now();

    let frame = 0;

    let last = -1;

    delete el.dataset.done;

    const tick = (now: number) => {
      const p = clamp(
        (now - start) / 530
      );

      const step =
        Math.floor(p * 18);

      if (step !== last) {
        last = step;

        el.textContent = letters
          .map((c, i) =>
            /\s/.test(c) ||
            i < p * letters.length
              ? c
              : glyphs[
                  (i * 7 + step) %
                    glyphs.length
                ]
          )
          .join("");
      }

      if (p < 1) {
        frame =
          requestAnimationFrame(tick);
      } else {
        el.dataset.done = "true";
      }
    };

    tick(start);

    return () => {
      cancelAnimationFrame(frame);
    };
  }, [value, reduced]);

  if (reduced) {
    return <>{value}</>;
  }

  return (
    <span className="decode">
      <span>{value}</span>

      <span
        ref={ref}
        aria-hidden="true"
      />
    </span>
  );
}

function portraitEffect() {
  const img =
    document.querySelector<HTMLImageElement>(
      "#contact .finale__img"
    );

  const host =
    img?.parentElement;

  if (!img || !host) return;

  const canvas =
    document.createElement("canvas");

  const ctx =
    canvas.getContext("2d");

  if (!ctx) return;

  const css =
    getComputedStyle(img);

  const [ax, ay] =
    css.objectPosition
      .split(" ")
      .map((n) => parseFloat(n) / 100);

  canvas.className =
    "portrait-mosaic";

  canvas.setAttribute(
    "aria-hidden",
    "true"
  );

  Object.assign(canvas.style, {
    position: "absolute",

    inset: "0",

    width: "100%",

    height: "100%",

    border: css.border,

    borderRadius: css.borderRadius,

    maskImage: css.maskImage,

    background: "#0a0e15",

    pointerEvents: "none",

    visibility: "hidden",
  });

  host.insertBefore(
    canvas,
    img.nextSibling
  );

  let progress = 0;

  let frame = 0;

  let stopped = false;

  let px = 0;

  let py = 0;

  let pulseAt = -Infinity;

  const draw = (now: number) => {
    frame = 0;

    if (stopped) return;

    const pulse = clamp(
      1 - (now - pulseAt) / 580
    );

    if (
      !img.naturalWidth ||
      !img.naturalHeight ||
      (progress >= 1 && !pulse)
    ) {
      canvas.style.visibility =
        "hidden";

      return;
    }

    const w = img.clientWidth;

    const h = img.clientHeight;

    if (!w || !h) return;

    const dpr = Math.min(
      2,
      window.devicePixelRatio || 1
    );

    const bw =
      Math.round(w * dpr);

    const bh =
      Math.round(h * dpr);

    if (
      canvas.width !== bw ||
      canvas.height !== bh
    ) {
      canvas.width = bw;

      canvas.height = bh;
    }

    ctx.setTransform(
      bw / w,
      0,
      0,
      bh / h,
      0,
      0
    );

    ctx.clearRect(0, 0, w, h);

    canvas.style.backgroundColor =
      progress < 1
        ? "#0a0e15"
        : "transparent";

    const fit = Math.max(
      w / img.naturalWidth,
      h / img.naturalHeight
    );

    const sx =
      (
        img.naturalWidth -
        w / fit
      ) * ax;

    const sy =
      (
        img.naturalHeight -
        h / fit
      ) * ay;

    const size = Math.max(
      10,
      Math.ceil(w / 28)
    );

    let seed = 561;

    const random = () => {
      seed =
        (seed * 16807) %
        2147483647;

      return seed / 2147483647;
    };

    for (
      let y = 0;
      y < h;
      y += size
    ) {
      for (
        let x = 0;
        x < w;
        x += size
      ) {
        const tw = Math.min(
          size,
          w - x
        );

        const th = Math.min(
          size,
          h - y
        );

        const mx = x + tw / 2;

        const my = y + th / 2;

        const delay =
          0.27 * x / w +
          0.12 * y / h +
          random() * 0.22;

        const dx =
          (random() - 0.5) * w;

        const dy =
          (random() - 0.5) * h;

        const depth =
          0.25 + random() * 0.5;

        const p = clamp(
          (progress - delay) /
            0.38
        );

        if (!p) continue;

        const distance =
          Math.hypot(
            mx - px,
            my - py
          );

        const kick =
          pulse *
          clamp(
            1 -
              distance /
                (w * 0.32)
          );

        if (
          progress >= 1 &&
          !kick
        ) {
          continue;
        }

        const drift =
          (1 - p) ** 3 +
          kick * 0.13;

        const scale =
          p /
          (1 + depth * drift);

        const tx =
          mx +
          dx * drift -
          tw * scale / 2;

        const ty =
          my +
          dy * drift -
          th * scale / 2;

        if (progress >= 1) {
          ctx.globalAlpha =
            kick * 0.88;

          ctx.fillStyle =
            "#0a0e15";

          ctx.fillRect(
            x,
            y,
            tw,
            th
          );
        }

        ctx.globalAlpha =
          progress < 1
            ? p
            : Math.min(
                1,
                kick * 3
              );

        ctx.drawImage(
          img,

          sx + x / fit,

          sy + y / fit,

          tw / fit,

          th / fit,

          tx,

          ty,

          tw * scale,

          th * scale
        );
      }
    }

    ctx.globalAlpha = 1;

    canvas.style.visibility =
      "visible";

    if (pulse > 0) {
      frame =
        requestAnimationFrame(draw);
    }
  };

  const wake = () => {
    if (!stopped && !frame) {
      frame =
        requestAnimationFrame(draw);
    }
  };

  const move = (e: PointerEvent) => {
    if (
      e.type === "pointermove" &&
      e.pointerType !== "mouse"
    ) {
      return;
    }

    const rect =
      img.getBoundingClientRect();

    if (
      !rect.width ||
      !rect.height
    ) {
      return;
    }

    px =
      (e.clientX - rect.left) *
      img.clientWidth /
      rect.width;

    py =
      (e.clientY - rect.top) *
      img.clientHeight /
      rect.height;

    pulseAt = performance.now();

    wake();
  };

  const update = (
    self: ScrollTrigger
  ) => {
    progress =
      clamp(self.progress);

    wake();
  };

  const scroll =
    ScrollTrigger.create({
      trigger: "#contact",

      start: "top 84%",

      end: "clamp(top 40%)",

      onUpdate: update,

      onRefresh: update,
    });

  const resize =
    new ResizeObserver(wake);

  resize.observe(img);

  img.addEventListener(
    "load",
    wake
  );

  host.addEventListener(
    "pointermove",
    move
  );

  host.addEventListener(
    "pointerdown",
    move
  );

  update(scroll);

  return () => {
    stopped = true;

    scroll.kill();

    resize.disconnect();

    cancelAnimationFrame(frame);

    img.removeEventListener(
      "load",
      wake
    );

    host.removeEventListener(
      "pointermove",
      move
    );

    host.removeEventListener(
      "pointerdown",
      move
    );

    canvas.remove();
  };
}

const scenes = [
  [
    "learn",
    ".learn__left, .learn__edu, .learn__legend, .learn__detail",
    ".learn__orbit",
  ],

  [
    "build",
    ".build__left, .build__rail",
    ".build__schematic",
  ],

  [
    "explore",
    ".explore__left, .explore__dossier, .explore__timeline",
    ".explore__canvas",
  ],

  [
    "evolve",
    ".evolve__head",
    ".vrail",
  ],
] as const;

function animateSections(
  compact: boolean
) {
  const distance =
    compact ? 22 : 56;

  const tilt =
    compact ? 3 : 9;

  for (const [
    id,
    panels,
    visual,
  ] of scenes) {
    const section =
      document.getElementById(id);

    if (!section) continue;

    const timeline = gsap.timeline({
      scrollTrigger: {
        trigger: section,

        start: "top 94%",

        end: "top 4%",

        scrub: 0.22,
      },
    });

    timeline.fromTo(
      section.querySelectorAll(panels),

      {
        y: distance,

        opacity: 0,

        rotationX: tilt,

        transformPerspective: 1150,
      },

      {
        y: 0,

        rotationX: 0,

        opacity: 1,

        duration: 0.66,

        stagger: 0.085,

        ease: "power2.out",
      },

      0.05
    );

    const subject =
      section.querySelector(visual);

    if (subject) {
      timeline.fromTo(
        subject,

        {
          opacity: 0.08,

          scale: compact
            ? 0.94
            : 0.81,

          y: distance * 0.8,

          rotationY: -tilt,

          transformPerspective: 1250,
        },

        {
          opacity: 1,

          scale: 1,

          y: 0,

          rotationY: 0,

          ease: "power2.out",

          duration: 1,
        },

        0
      );
    }

    const extras =
      section.querySelectorAll(
        ".gate-label, .build__inspector"
      );

    if (extras.length) {
      timeline.fromTo(
        extras,

        {
          opacity: 0,
        },

        {
          opacity: 1,

          duration: 0.48,

          stagger: 0.06,
        },

        0.26
      );
    }
  }

  for (const stage of document.querySelectorAll<HTMLElement>(
    ".hero__stage, .learn__stage, .build__stage, .explore__stage"
  )) {
    const section =
      stage.parentElement;

    if (!section) continue;

    gsap.to(stage, {
      scale: compact
        ? 0.975
        : 0.93,

      opacity: 0.18,

      rotationX: compact
        ? -2
        : -6,

      transformPerspective: 1450,

      transformOrigin: "50% 85%",

      ease: "none",

      scrollTrigger: {
        trigger: section,

        start: "bottom bottom",

        end: "bottom 6%",

        scrub: true,
      },
    });
  }

  document
    .querySelectorAll(
      ".release__title, .finale__headline"
    )
    .forEach((title) => {
      gsap.fromTo(
        title,

        {
          clipPath:
            "inset(0 0 100% 0)",
        },

        {
          clipPath:
            "inset(0 0 0% 0)",

          ease: "power2.out",

          scrollTrigger: {
            trigger: title,

            start: "top 90%",

            end: "clamp(top 61%)",

            scrub: 0.18,
          },
        }
      );
    });
}

export default function Motion() {
  const bar =
    useRef<HTMLDivElement>(null);

  const reduced =
    usePrefersReducedMotion();

  useLayoutEffect(() => {
    if (!bar.current) return;

    const meter = gsap.context(() => {
      gsap.fromTo(
        bar.current,

        {
          scaleX: 0,
        },

        {
          scaleX: 1,

          ease: "none",

          scrollTrigger: {
            start: 0,

            end: "max",

            scrub: true,
          },
        }
      );
    });

    const media =
      gsap.matchMedia();

    const cleanup = reduced
      ? undefined
      : portraitEffect();

    if (!reduced) {
      media.add(
        {
          all: "all",

          compact:
            "(max-width: 759px), (max-aspect-ratio: 5/4)",
        },

        (context) =>
          animateSections(
            !!context.conditions?.compact
          )
      );
    }

    const refresh =
      requestAnimationFrame(() => {
        ScrollTrigger.refresh();
      });

    return () => {
      cancelAnimationFrame(refresh);

      media.revert();

      meter.revert();

      cleanup?.();
    };
  }, [reduced]);

  return (
    <div
      ref={bar}
      className="motion-meter"
      aria-hidden="true"
    />
  );
}