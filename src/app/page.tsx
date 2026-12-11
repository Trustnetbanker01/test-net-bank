import Link from "next/link";
import { BankLogo } from "@/components/BankLogo";
import { TrustIllustration } from "@/components/illustrations/TrustIllustration";
import { TrustAuroraField } from "@/components/motion/TrustAuroraField";
import { ThemeFloatingToggle } from "@/components/ThemeFloatingToggle";
import { ShieldCheck, Smartphone, Monitor } from "lucide-react";

export default function Home() {
  return (
    <div
      data-trust-scroll="marketing"
      className="trust-live-ambient trust-scroll-area trust-marketing-spectacle h-[100dvh] max-h-[100dvh] min-h-0 w-full min-w-0 overflow-x-clip overflow-y-auto overscroll-y-contain bg-trust-surface text-foreground"
    >
      <TrustAuroraField />
      <ThemeFloatingToggle />
      {/* Phone & tablet */}
      <div className="mx-auto flex min-h-[100dvh] w-full min-w-0 max-w-lg flex-col justify-center px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(4.75rem,env(safe-area-inset-top))] sm:max-w-md sm:px-6 sm:pt-8 md:max-w-2xl md:px-8 lg:hidden">
        <TrustIllustration
          variant="hero"
          priority
          className="mb-6 animate-trust-fade-in w-full max-w-sm self-center"
        />
        <div className="trust-card trust-card-elevated trust-card-spectacle animate-trust-spectacle-page p-6 text-center sm:p-8">
          <BankLogo centered />
          <h1 className="trust-display mt-6">Welcome</h1>
          <p className="trust-caption mt-4 text-center">
            Register or sign in to open your dashboard.
          </p>
          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:justify-center">
            <AuthLinks />
          </div>
        </div>
      </div>

      {/* Desktop */}
      <div className="mx-auto hidden min-h-screen w-full max-w-6xl grid-cols-1 items-center gap-10 px-6 py-12 lg:grid lg:grid-cols-2 lg:gap-12 xl:max-w-7xl xl:gap-16">
        <section className="animate-trust-spectacle-page space-y-6">
          <TrustIllustration variant="hero" priority className="w-full max-w-md" />
          <BankLogo />
          <h1 className="trust-page-title-spectacle max-w-lg text-2xl font-semibold leading-snug tracking-tight text-foreground xl:text-[1.75rem]">
            Banking built for mobile.
            <span className="trust-gradient-text-spectacle-strong"> Ready for any country.</span>
          </h1>
          <p className="max-w-md text-sm text-trust-muted">
            Mobile home and desktop console. Balances, cards, and transfers load from your signed-in
            account on the server.
          </p>
          <ul className="space-y-3 text-sm text-foreground/85">
            <li className="flex items-center gap-2">
              <Smartphone className="h-4 w-4 shrink-0 text-trust-primary" />
              Phone-first dashboard and bottom navigation
            </li>
            <li className="flex items-center gap-2">
              <Monitor className="h-4 w-4 shrink-0 text-trust-primary" />
              Sidebar workspace and admin console on large screens
            </li>
          </ul>
        </section>
        <div className="trust-card trust-card-elevated trust-card-spectacle animate-trust-spectacle-page p-8 sm:p-10">
          <h2 className="trust-page-title text-center">Client access</h2>
          <p className="trust-caption mt-2 text-center">
            Sign in once — responsive layout adapts to your device.
          </p>
          <div className="mt-8 flex flex-col gap-3">
            <AuthLinks />
          </div>
        </div>
      </div>
    </div>
  );
}

function AuthLinks() {
  return (
    <>
      <Link
        href="/register"
        className="trust-btn trust-btn-primary trust-btn-spectacle block flex-1 bg-trust-primary py-2.5 text-center text-sm font-semibold text-white sm:inline-block sm:min-w-[160px]"
      >
        Create account
      </Link>
      <Link
        href="/login"
        className="trust-btn trust-pill trust-btn-spectacle block flex-1 py-2.5 text-center text-sm font-semibold text-trust-primary sm:inline-block sm:min-w-[160px]"
      >
        Sign in
      </Link>
    </>
  );
}