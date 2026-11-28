"use client";

import Link from "next/link";

export function DevMailPreview({ href }: { href?: string }) {
  if (!href || process.env.NODE_ENV === "production") return null;
  return (
    <p className="trust-caption mt-3 rounded-[8px] border border-dashed border-trust-primary/40 bg-trust-primary/5 p-3 text-left text-trust-muted">
      <span className="font-semibold text-foreground/90">Dev mail preview:</span>{" "}
      <Link href={href} className="break-all font-mono text-xs text-trust-primary underline-offset-2 hover:underline">
        {href}
      </Link>
    </p>
  );
}