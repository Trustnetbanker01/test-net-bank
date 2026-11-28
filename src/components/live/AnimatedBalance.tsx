"use client";

import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";

export function AnimatedBalance({
  value,
  format,
  className,
}: {
  value: number;
  format: (n: number) => string;
  className?: string;
}) {
  const [display, setDisplay] = useState(value);
  const [flash, setFlash] = useState(false);
  const prev = useRef(value);

  useEffect(() => {
    if (prev.current === value) return;
    const from = prev.current;
    prev.current = value;
    setFlash(true);
    const start = performance.now();
    const duration = 520;

    const frame = (now: number) => {
      const t = Math.min(1, (now - start) / duration);
      const eased = 1 - (1 - t) ** 3;
      setDisplay(from + (value - from) * eased);
      if (t < 1) requestAnimationFrame(frame);
      else setDisplay(value);
    };
    requestAnimationFrame(frame);
    const flashOff = window.setTimeout(() => setFlash(false), 600);
    return () => window.clearTimeout(flashOff);
  }, [value]);

  return (
    <span className={cn(className, flash && "trust-balance-flash")}>{format(display)}</span>
  );
}