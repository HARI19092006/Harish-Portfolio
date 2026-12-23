import { useLayoutEffect, useRef, type CSSProperties, type ElementType, type ReactNode } from "react";
import { gsap } from "../lib/scroll";
import { usePrefersReducedMotion } from "../lib/hooks";

type RevealProps = {
  children: ReactNode;
  className?: string;
  delay?: number;
  y?: number;
  as?: ElementType;
  style?: CSSProperties;
};

/**
 * Lightweight scroll-reveal wrapper — fades and slides content in once
 * when it enters the viewport. Content stays visible when motion is reduced.
 */
export default function Reveal({ children, className = "", delay = 0, y = 26, as: Tag = "div", style }: RevealProps) {
  const ref = useRef<HTMLElement | null>(null);
  const reduced = usePrefersReducedMotion();

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el || reduced) return;

    const ctx = gsap.context(() => {
      gsap.fromTo(
        el,
        { y, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.9,
          ease: "power3.out",
          delay,
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        },
      );
    }, el);

    return () => ctx.revert();
  }, [delay, reduced, y]);

  return (
    <Tag ref={ref} className={className} style={style}>
      {children}
    </Tag>
  );
}
