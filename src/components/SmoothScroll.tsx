"use client";

import { usePathname } from "next/navigation";
import { useEffect } from "react";
import {
  prefersReducedMotion,
  scrollPageToTop,
  smoothScrollElementIntoView,
} from "@/lib/smooth-scroll";

/** In-page anchors, route scroll-to-top, and global smooth-scroll polish. */
export function SmoothScroll() {
  const pathname = usePathname();

  useEffect(() => {
    scrollPageToTop();
  }, [pathname]);

  useEffect(() => {
    if (prefersReducedMotion()) return;

    function onClick(event: MouseEvent) {
      const target = event.target;
      if (!(target instanceof Element)) return;
      const anchor = target.closest<HTMLAnchorElement>('a[href^="#"]');
      if (!anchor || anchor.hash.length < 2) return;
      const id = anchor.hash.slice(1);
      const el = document.getElementById(id);
      if (!el) return;
      event.preventDefault();
      smoothScrollElementIntoView(el, { offset: 88 });
    }

    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  return null;
}
