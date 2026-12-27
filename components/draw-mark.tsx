"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { useInView, useReducedMotion } from "motion/react";

export function DrawMark({
  children,
  viewBox = "0 0 44 44",
  className,
}: {
  children: ReactNode;
  viewBox?: string;
  className?: string;
}) {
  const ref = useRef<SVGSVGElement>(null);
  const visible = useInView(ref, { once: true, amount: 0.15 });
  const reduced = useReducedMotion();

  useEffect(() => {
    if (!visible || reduced) return;
    const svg = ref.current;
    let disposed = false;
    let animation: import("animejs").JSAnimation | undefined;
    void import("animejs").then(({ animate, createDrawable, stagger }) => {
      if (
        disposed ||
        !svg ||
        window.matchMedia("(prefers-reduced-motion: reduce)").matches
      )
        return;
      animation = animate(
        createDrawable(svg.querySelectorAll("circle, ellipse, path")),
        {
          draw: ["0 0", "0 1"],
          duration: 260,
          delay: stagger(14),
          ease: "outQuad",
        }
      );
    });
    return () => {
      disposed = true;
      animation?.revert();
    };
  }, [visible, reduced]);

  return (
    <svg
      ref={ref}
      aria-hidden="true"
      className={className}
      viewBox={viewBox}
      fill="none"
      stroke="currentColor"
    >
      {children}
    </svg>
  );
}
