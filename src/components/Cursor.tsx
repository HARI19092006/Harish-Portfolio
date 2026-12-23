import { useEffect, useRef } from "react";

import {
  useFinePointer,
  usePrefersReducedMotion,
} from "../lib/hooks";

import { gsap } from "../lib/scroll";

const targets = [
  "[data-magnetic]",
  ".logo-mark",
  ".nav-pill__link",
  ".status__next",
  ".proj__links a",
  ".status",
  ".skill-detail",
  ".build__inspector",
  ".dossier",
  ".cert",
  ".hack",
  ".note",
].join(", ");

function getMode(el: Element | null) {
  if (el?.closest(".sys-node")) {
    return "inspect";
  }

  if (el?.closest(".orb-node")) {
    return "trace";
  }

  if (
    el?.closest(
      ".hero__portrait, .finale__portrait"
    )
  ) {
    return "pulse";
  }

  if (el?.closest("a, button")) {
    return "link";
  }

  if (el?.closest(".orbit")) {
    return "drag";
  }

  return "";
}

export default function Cursor() {
  const dotRef =
    useRef<HTMLDivElement>(null);

  const ringRef =
    useRef<HTMLDivElement>(null);

  const fine = useFinePointer();

  const reduced =
    usePrefersReducedMotion();

  const enabled = fine && !reduced;

  useEffect(() => {
    const dot = dotRef.current;

    const ring = ringRef.current;

    if (!enabled || !dot || !ring) return;

    const root = document.documentElement;

    let target: HTMLElement | null = null;

    let x = 0;
    let y = 0;

    let rx = 0;
    let ry = 0;

    let frame = 0;
    let hoverFrame = 0;

    let last = 0;

    let active = false;

    const place = (
      el: HTMLElement,
      a: number,
      b: number
    ) => {
      el.style.transform =
        `translate3d(${a}px, ${b}px, 0)`;
    };

    const glide = (now: number) => {
      frame = 0;

      const dt = Math.max(
        0,
        Math.min(60, now - last)
      );

      const ease =
        1 - Math.exp(-dt / 78);

      last = now;

      rx += (x - rx) * ease;

      ry += (y - ry) * ease;

      if (
        Math.abs(x - rx) +
          Math.abs(y - ry) >
        0.2
      ) {
        frame =
          requestAnimationFrame(glide);
      } else {
        rx = x;
        ry = y;
      }

      place(ring, rx, ry);
    };

    const resetTarget = () => {
      if (!target) return;

      for (const key of [
        "--mx",
        "--my",
        "--lean-x",
        "--lean-y",
      ]) {
        target.style.removeProperty(key);
      }

      target.classList.remove("has-light");

      target = null;
    };

    const updateHover = () => {
      hoverFrame = 0;

      if (!active) return;

      const el =
        document.elementFromPoint(x, y);

      const mode = getMode(el);

      if (ring.dataset.mode !== mode) {
        ring.dataset.mode = mode;
      }

      ring.classList.toggle(
        "flip",
        x > window.innerWidth - 153
      );

      const next =
        el?.closest<HTMLElement>(
          targets
        ) ?? null;

      if (next !== target) {
        resetTarget();

        target = next;
      }

      if (!target) return;

      const rect =
        target.getBoundingClientRect();

      if (!rect.width || !rect.height) {
        return;
      }

      const u =
        (x - rect.left) / rect.width;

      const v =
        (y - rect.top) / rect.height;

      target.style.setProperty(
        "--mx",
        `${100 * u}%`
      );

      target.style.setProperty(
        "--my",
        `${100 * v}%`
      );

      target.style.setProperty(
        "--lean-x",
        String(u - 0.5)
      );

      target.style.setProperty(
        "--lean-y",
        String(v - 0.5)
      );

      target.classList.add("has-light");
    };

    const scheduleHover = () => {
      if (active && !hoverFrame) {
        hoverFrame =
          requestAnimationFrame(
            updateHover
          );
      }
    };

    const hide = () => {
      active = false;

      cancelAnimationFrame(frame);

      cancelAnimationFrame(hoverFrame);

      frame = 0;
      hoverFrame = 0;

      resetTarget();

      root.classList.remove(
        "has-cursor"
      );

      ring.classList.remove(
        "is-down",
        "flip"
      );

      ring.dataset.mode = "";

      ring.style.visibility = "hidden";

      dot.style.visibility = "hidden";
    };

    const move = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        hide();

        return;
      }

      x = e.clientX;
      y = e.clientY;

      if (!active) {
        active = true;

        rx = x;
        ry = y;

        place(ring, rx, ry);

        root.classList.add(
          "has-cursor"
        );

        ring.style.visibility =
          "visible";

        dot.style.visibility =
          "visible";

        ring.style.opacity = "1";

        dot.style.opacity = "1";
      }

      place(dot, x, y);

      if (!frame) {
        last = performance.now() - 8;

        frame =
          requestAnimationFrame(glide);
      }

      scheduleHover();
    };

    const press = (e: PointerEvent) => {
      move(e);

      if (active) {
        ring.classList.add("is-down");
      }
    };

    const release = () => {
      ring.classList.remove("is-down");
    };

    const controller =
      new AbortController();

    const opts = {
      passive: true,
      signal: controller.signal,
    };

    window.addEventListener(
      "pointermove",
      move,
      opts
    );

    window.addEventListener(
      "pointerdown",
      press,
      opts
    );

    window.addEventListener(
      "pointerup",
      release,
      opts
    );

    window.addEventListener(
      "pointercancel",
      hide,
      opts
    );

    window.addEventListener(
      "blur",
      hide,
      opts
    );

    window.addEventListener(
      "scroll",
      scheduleHover,
      opts
    );

    window.addEventListener(
      "resize",
      scheduleHover,
      opts
    );

    root.addEventListener(
      "mouseleave",
      hide,
      opts
    );

    return () => {
      controller.abort();

      hide();
    };
  }, [enabled]);

  useEffect(() => {
    if (!enabled) return;

    const layers = [
      {
        selector: ".hero__giant",
        depth: -13,
        tilt: false,
      },

      {
        selector: ".hero__portrait",
        depth: 8,
        tilt: false,
      },

      {
        selector: ".hero__glow--blue",
        depth: 47,
        tilt: false,
      },

      {
        selector: ".schematic",
        depth: 2.5,
        tilt: true,
      },
    ];

    const setters: Array<
      (x: number, y: number) => void
    > = [];

    const ctx = gsap.context(() => {
      for (const {
        selector,
        depth,
        tilt,
      } of layers) {
        const el =
          document.querySelector<HTMLElement>(
            selector
          );

        if (!el) continue;

        const opts = {
          duration: 0.76,
          ease: "power3.out",
        };

        const moveX = gsap.quickTo(
          el,
          tilt ? "rotationY" : "x",
          opts
        );

        const moveY = gsap.quickTo(
          el,
          tilt ? "rotationX" : "y",
          opts
        );

        setters.push((x, y) => {
          moveX(x * depth);

          moveY(
            y *
              depth *
              (tilt ? -0.65 : 0.4)
          );
        });
      }
    });

    const reset = () => {
      setters.forEach((set) =>
        set(0, 0)
      );
    };

    const update = (e: PointerEvent) => {
      if (e.pointerType !== "mouse") {
        return;
      }

      const x =
        (2 * e.clientX) /
          window.innerWidth -
        1;

      const y =
        (2 * e.clientY) /
          window.innerHeight -
        1;

      setters.forEach((set) =>
        set(x, y)
      );
    };

    window.addEventListener(
      "pointermove",
      update,
      { passive: true }
    );

    window.addEventListener(
      "blur",
      reset
    );

    document.documentElement.addEventListener(
      "mouseleave",
      reset
    );

    return () => {
      window.removeEventListener(
        "pointermove",
        update
      );

      window.removeEventListener(
        "blur",
        reset
      );

      document.documentElement.removeEventListener(
        "mouseleave",
        reset
      );

      ctx.revert();
    };
  }, [enabled]);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={dotRef}
        className="cursor-dot"
        aria-hidden="true"
      />

      <div
        ref={ringRef}
        className="cursor-ring"
        aria-hidden="true"
      >
        <i />
      </div>
    </>
  );
}