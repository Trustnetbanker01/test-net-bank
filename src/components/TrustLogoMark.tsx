"use client";

import { useId } from "react";
import { cn } from "@/lib/cn";

type TrustLogoMarkProps = {
  className?: string;
  /** Slightly brighter gradient on navy backgrounds */
  onDark?: boolean;
};

/**
 * TrustNet mark: neo-classical pediment + columns on a rounded blue tile.
 */
export function TrustLogoMark({ className, onDark }: TrustLogoMarkProps) {
  const rawId = useId().replace(/:/g, "");
  const gradId = `trustMarkGrad-${rawId}`;

  return (
    <svg
      viewBox="0 0 48 48"
      className={cn("shrink-0", className)}
      aria-hidden
      role="img"
    >
      <defs>
        <linearGradient
          id={gradId}
          x1="8"
          y1="6"
          x2="40"
          y2="42"
          gradientUnits="userSpaceOnUse"
        >
          <stop offset="0%" stopColor={onDark ? "#3b82f6" : "#3b82f6"} />
          <stop offset="55%" stopColor="#1d4ed8" />
          <stop offset="100%" stopColor={onDark ? "#1d4ed8" : "#1e3a8a"} />
        </linearGradient>
      </defs>
      <rect width="48" height="48" rx="13" fill={`url(#${gradId})`} />
      <rect
        width="48"
        height="48"
        rx="13"
        fill="none"
        stroke="rgb(255 255 255 / 0.18)"
        strokeWidth="1"
      />
      <g
        fill="none"
        stroke="#ffffff"
        strokeWidth="2.15"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        <path d="M13.5 18.5 24 11.5 34.5 18.5" />
        <path d="M12 18.5h24" />
        <path d="M17 33.5V21 M24 33.5v-15 M31 33.5V21" />
        <path d="M11 33.5h26" />
        <path d="M9.5 36.5h29" opacity="0.92" />
      </g>
      <circle cx="24" cy="8" r="1.25" fill="#93c5fd" opacity="0.9" />
    </svg>
  );
}
