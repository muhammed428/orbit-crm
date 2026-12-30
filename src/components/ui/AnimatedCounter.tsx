"use client";

import { useEffect, useRef, useState } from "react";
import { useReducedMotion } from "motion/react";

/**
 * Smoothly counts up/down when `value` changes. Respects prefers-reduced-motion
 * (jumps straight to the final value on the next frame).
 */
export function AnimatedCounter({
  value,
  format,
  duration = 900,
  className,
}: {
  value: number;
  format: (value: number) => string;
  duration?: number;
  className?: string;
}) {
  const reduceMotion = useReducedMotion();
  const [display, setDisplay] = useState(0);
  const previousRef = useRef(0);

  useEffect(() => {
    const from = previousRef.current;
    const to = value;
    previousRef.current = to;
    let start: number | null = null;
    let frame = 0;

    const tick = (now: number) => {
      if (reduceMotion) {
        setDisplay(to);
        return;
      }
      if (start === null) start = now;
      const progress = Math.min(1, (now - start) / duration);
      const eased = 1 - Math.pow(1 - progress, 3);
      setDisplay(from + (to - from) * eased);
      if (progress < 1) frame = requestAnimationFrame(tick);
    };

    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [value, reduceMotion, duration]);

  return <span className={className}>{format(display)}</span>;
}
