import { cn } from "@/lib/cn";

/** Aurora + starfield (CSS-only). Use `contained` inside the main pane so the sidebar stays plain. */
export function TrustAuroraField({ contained }: { contained?: boolean }) {
  return (
    <div
      className={cn("trust-spectacle-aurora", contained && "trust-spectacle-aurora--contained")}
      aria-hidden
    >
      <div className="trust-spectacle-aurora__blob trust-spectacle-aurora__blob--1" />
      <div className="trust-spectacle-aurora__blob trust-spectacle-aurora__blob--2" />
      <div className="trust-spectacle-aurora__blob trust-spectacle-aurora__blob--3" />
      <div className="trust-spectacle-starfield" />
      <div className="trust-spectacle-prism" />
      <div className="trust-spectacle-meteors">
        <span />
        <span />
        <span />
      </div>
    </div>
  );
}