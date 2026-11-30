"use client";

import { usePathname } from "next/navigation";
import { cn } from "@/lib/cn";

export function AnimatedMain({
  children,
  className,
}: {
  children: React.ReactNode;
  className?: string;
}) {
  const pathname = usePathname();

  return (
    <div
      key={pathname}
      data-trust-scroll="main"
      className={cn(
        "animate-trust-spectacle-page animate-trust-spectacle-main trust-scroll-area trust-scroll-main min-h-0 min-w-0 flex-1 overflow-x-clip overflow-y-auto overscroll-y-contain",
        className,
      )}
    >
      {children}
    </div>
  );
}