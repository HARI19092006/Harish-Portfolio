import { useLayoutEffect, useRef, type ReactNode } from "react";
import { ScrollTrigger } from "../lib/scroll";
import { usePrefersReducedMotion } from "../lib/hooks";

type ReleaseProps = {
  id: string;
  className?: string;
  children: ReactNode;
};

/**
 * One "release" panel in the Evolve list. Adds `.is-in` when it scrolls into
 * view, which triggers the staggered `.rv` reveal transitions in CSS.
 */
export default function Release({ id, className = "", children }: ReleaseProps) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;

    if (reduced) {
      el.classList.add("is-in");
      return;
    }

    // Already within the reveal zone (e.g. landed directly on an anchor)?
    if (el.getBoundingClientRect().top < window.innerHeight * 0.86) {
      el.classList.add("is-in");
    }

    const st = ScrollTrigger.create({
      trigger: el,
      start: "top 82%",
      once: true,
      onEnter: () => el.classList.add("is-in"),
    });

    return () => st.kill();
  }, [reduced]);

  return (
    <div ref={ref} id={id} className={`release ${className}`}>
      {children}
    </div>
  );
}
