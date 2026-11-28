/** Full-view aurora + starfield behind dashboard and auth (CSS-only, pointer-events none). */
export function TrustAuroraField() {
  return (
    <div className="trust-spectacle-aurora" aria-hidden>
      <div className="trust-spectacle-aurora__blob trust-spectacle-aurora__blob--1" />
      <div className="trust-spectacle-aurora__blob trust-spectacle-aurora__blob--2" />
      <div className="trust-spectacle-aurora__blob trust-spectacle-aurora__blob--3" />
      <div className="trust-spectacle-starfield" />
    </div>
  );
}