import Lenis from "lenis";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

let lenis: Lenis | null = null;
let tickerFn: ((time: number) => void) | null = null;

export function prefersReducedMotion() {
  return (
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches
  );
}

export function initSmoothScroll() {
  if (lenis) return lenis;

  lenis = new Lenis({
    lerp: 0.105,
    allowNestedScroll: true,
    smoothWheel: true,
    wheelMultiplier: 1,
    touchMultiplier: 1.4,
  });

  lenis.on("scroll", ScrollTrigger.update);

  tickerFn = (time: number) => {
    lenis?.raf(time * 1000);
  };

  gsap.ticker.add(tickerFn);
  gsap.ticker.lagSmoothing(0);

  return lenis;
}

export function destroySmoothScroll() {
  if (tickerFn) {
    gsap.ticker.remove(tickerFn);
  }

  tickerFn = null;
  lenis?.destroy();
  lenis = null;
}

export function lockScroll(locked: boolean) {
  if (locked) {
    lenis?.stop();
    document.documentElement.classList.add("is-locked");
  } else {
    lenis?.start();
    document.documentElement.classList.remove("is-locked");
  }
}

type ScrollTarget = string | number | HTMLElement;

export function scrollToTarget(
  target: ScrollTarget,
  offset = 0
) {
  const reduced = prefersReducedMotion();

  if (lenis && !reduced) {
    lenis.scrollTo(target, {
      offset,
      duration: typeof target === "number" ? 0.88 : 1.28,
      easing: (t) =>
        t < 0.5
          ? 4 * t * t * t
          : 1 - Math.pow(2 - 2 * t, 3) / 2,
    });

    return;
  }

  if (typeof target === "number") {
    window.scrollTo({
      top: target + offset,
      behavior: reduced ? "auto" : "smooth",
    });

    return;
  }

  const el =
    typeof target === "string"
      ? document.querySelector<HTMLElement>(target)
      : target;

  if (!el) return;

  const top =
    el.getBoundingClientRect().top +
    window.scrollY +
    offset;

  window.scrollTo({
    top,
    behavior: reduced ? "auto" : "smooth",
  });
}

export function refreshScrollTriggers() {
  ScrollTrigger.refresh();
}

export { gsap, ScrollTrigger };