import { TrustAuroraField } from "@/components/motion/TrustAuroraField";
import { ThemeFloatingToggle } from "@/components/ThemeFloatingToggle";
import { cn } from "@/lib/cn";

export function AuthSplitLayout({
  aside,
  form,
  mobileHeader,
  formDensity = "default",
}: {
  aside: React.ReactNode;
  form: React.ReactNode;
  mobileHeader?: React.ReactNode;
  /** Wider column for long forms (register). */
  formDensity?: "default" | "register";
}) {
  const isRegister = formDensity === "register";

  return (
    <div
      data-trust-scroll="auth"
      data-auth-form={isRegister ? "register" : undefined}
      className="trust-live-ambient trust-auth-spectacle-shell trust-scroll-area h-[100dvh] max-h-[100dvh] min-h-0 w-full min-w-0 overflow-x-clip overflow-y-auto overscroll-y-contain bg-trust-surface text-foreground"
    >
      <TrustAuroraField />
      <ThemeFloatingToggle />
      <div
        className={cn(
          "mx-auto flex w-full min-w-0 max-w-lg flex-col px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(3.75rem,env(safe-area-inset-top))] sm:px-6 sm:pb-[max(2.25rem,env(safe-area-inset-bottom))] sm:pt-[max(4.25rem,env(safe-area-inset-top))] md:max-w-2xl md:px-8 lg:box-border lg:min-h-[100dvh] lg:max-w-6xl lg:flex-row lg:items-center lg:justify-center lg:gap-12 lg:px-8 lg:py-10 xl:max-w-7xl xl:gap-16 2xl:max-w-[90rem]",
          isRegister ? "sm:max-w-lg md:max-w-3xl" : "sm:max-w-md",
        )}
      >
        <aside className="hidden min-w-0 flex-1 animate-trust-spectacle-page lg:block">{aside}</aside>
        <div
          className={cn(
            "w-full min-w-0 shrink-0 sm:mx-auto lg:mx-0",
            isRegister
              ? "sm:max-w-lg md:max-w-xl lg:max-w-[min(100%,32rem)] xl:max-w-[min(100%,34rem)]"
              : "sm:max-w-md lg:max-w-[min(100%,28rem)]",
          )}
        >
          {mobileHeader ? (
            <div
              data-auth-mobile-header
              className={cn(
                "mb-5 flex justify-center animate-trust-fade-in lg:hidden",
                isRegister && "mb-4 sm:mb-5 max-[500px]:landscape:mb-2",
              )}
            >
              {mobileHeader}
            </div>
          ) : null}
          <div
            className={cn(
              "auth-form-shell animate-trust-spectacle-page w-full min-w-0",
              isRegister && "auth-form-shell--register",
            )}
          >
            {form}
          </div>
        </div>
      </div>
    </div>
  );
}