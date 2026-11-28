const DEFAULT_MS = 480;

let activeScrollFrame = 0;

function easeOutExpo(t: number) {
  return t >= 1 ? 1 : 1 - 2 ** (-10 * t);
}

function cancelActiveScroll() {
  if (activeScrollFrame) {
    cancelAnimationFrame(activeScrollFrame);
    activeScrollFrame = 0;
  }
}

export const SCROLL_ROOT_SELECTOR =
  ".trust-scroll-area, .trust-scroll-y, .lang-scroll, [data-trust-scroll]";

export function prefersReducedMotion() {
  if (typeof window === "undefined") return true;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Eased scroll for a scrollable element (or window when el is null). */
export function smoothScrollTo(
  top: number,
  el: HTMLElement | null = null,
  durationMs = DEFAULT_MS,
) {
  cancelActiveScroll();

  if (prefersReducedMotion()) {
    if (el) el.scrollTop = top;
    else window.scrollTo({ top, left: 0, behavior: "auto" });
    return;
  }

  const start = el ? el.scrollTop : window.scrollY;
  const delta = top - start;
  if (Math.abs(delta) < 2) {
    if (el) el.scrollTop = top;
    else window.scrollTo({ top, left: 0, behavior: "auto" });
    return;
  }

  const startTime = performance.now();

  function frame(now: number) {
    const elapsed = now - startTime;
    const progress = Math.min(1, elapsed / durationMs);
    const next = start + delta * easeOutExpo(progress);
    if (el) el.scrollTop = next;
    else window.scrollTo({ top: next, left: 0, behavior: "auto" });
    if (progress < 1) {
      activeScrollFrame = requestAnimationFrame(frame);
    } else {
      activeScrollFrame = 0;
    }
  }

  activeScrollFrame = requestAnimationFrame(frame);
}

/** Horizontal eased scroll (nav strips, carousels). */
export function smoothScrollToX(
  left: number,
  el: HTMLElement,
  durationMs = 400,
) {
  if (prefersReducedMotion()) {
    el.scrollLeft = left;
    return;
  }
  const start = el.scrollLeft;
  const delta = left - start;
  if (Math.abs(delta) < 2) return;

  const startTime = performance.now();
  const easeOutCubic = (t: number) => 1 - (1 - t) ** 3;

  function frame(now: number) {
    const progress = Math.min(1, (now - startTime) / durationMs);
    el.scrollLeft = start + delta * easeOutCubic(progress);
    if (progress < 1) requestAnimationFrame(frame);
  }

  requestAnimationFrame(frame);
}

function isScrollable(el: HTMLElement, axis: "y" | "x") {
  const style = getComputedStyle(el);
  const overflow = axis === "y" ? style.overflowY : style.overflowX;
  if (!/auto|scroll|overlay/.test(overflow)) return false;
  return axis === "y"
    ? el.scrollHeight > el.clientHeight + 1
    : el.scrollWidth > el.clientWidth + 1;
}

/** Nearest scrollable ancestor (dashboard main pane, drawer, etc.). */
export function findScrollParent(el: HTMLElement): HTMLElement | null {
  let parent = el.parentElement;
  while (parent && parent !== document.body) {
    if (
      parent.matches(SCROLL_ROOT_SELECTOR) ||
      isScrollable(parent, "y")
    ) {
      return parent;
    }
    parent = parent.parentElement;
  }
  return null;
}

export function smoothScrollElementIntoView(
  el: HTMLElement,
  { offset = 88, durationMs = DEFAULT_MS }: { offset?: number; durationMs?: number } = {},
) {
  const container = findScrollParent(el);
  if (container) {
    const top =
      container.scrollTop +
      (el.getBoundingClientRect().top - container.getBoundingClientRect().top) -
      offset;
    smoothScrollTo(Math.max(0, top), container, durationMs);
    return;
  }
  const top = el.getBoundingClientRect().top + window.scrollY - offset;
  smoothScrollTo(Math.max(0, top), null, durationMs);
}

export function scrollAllRootsToTop() {
  if (typeof window === "undefined") return;

  const main = document.querySelector<HTMLElement>('[data-trust-scroll="main"]');
  const primary =
    main ??
    document.querySelector<HTMLElement>(
      '[data-trust-scroll="auth"], [data-trust-scroll="marketing"]',
    );

  document.querySelectorAll<HTMLElement>(SCROLL_ROOT_SELECTOR).forEach((node) => {
    if (node === primary) return;
    if (node.scrollTop > 0) node.scrollTop = 0;
    if (node.scrollLeft > 0) node.scrollLeft = 0;
  });

  if (primary && primary.scrollTop > 0) {
    smoothScrollTo(0, primary, 380);
    return;
  }

  if (window.scrollY > 0) {
    smoothScrollTo(0, null, 400);
  }
}

export function scrollPageToTop() {
  requestAnimationFrame(() => {
    requestAnimationFrame(() => scrollAllRootsToTop());
  });
}