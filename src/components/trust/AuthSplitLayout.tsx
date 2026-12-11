import { AuthWordmark } from "@/components/auth/AuthWordmark";
import { ThemeFloatingToggle } from "@/components/ThemeFloatingToggle";
import { cn } from "@/lib/cn";

export function AuthSplitLayout({
  aside,
  form,
  formDensity = "default",
  screen,
}: {
  aside: React.ReactNode;
  form: React.ReactNode;
  formDensity?: "default" | "register";
  screen?: "sign-in";
}) {
  const isRegister = formDensity === "register";
  const signIn = screen === "sign-in";

  return (
    <div
      data-trust-scroll="auth"
      data-auth-form={isRegister ? "register" : undefined}
      data-auth-screen={signIn ? "sign-in" : undefined}
      className="trust-auth-stage trust-scroll-area h-[100dvh] max-h-[100dvh] min-h-0 w-full min-w-0 overflow-x-clip overflow-y-auto overscroll-y-contain bg-trust-surface text-foreground"
    >
      <ThemeFloatingToggle />
      <div
        className={cn(
          "mx-auto flex w-full min-w-0 flex-col lg:min-h-[100dvh] lg:flex-row lg:items-stretch",
          signIn && "max-lg:justify-start",
          isRegister ? "lg:max-w-none" : "lg:max-w-none",
        )}
      >
        <aside className="auth-brand-panel hidden min-w-0 lg:flex">
          <AuthWordmark />
          {aside}
        </aside>
        <div
          className={cn(
            "relative flex w-full min-w-0 flex-1 flex-col justify-center px-4 pb-[max(2rem,env(safe-area-inset-bottom))] pt-[max(3.5rem,env(safe-area-inset-top))] sm:px-6 md:px-8",
            isRegister ? "lg:px-10 xl:px-14" : "lg:px-12 xl:px-16",
          )}
        >
          <div
            data-auth-mobile-header
            className={cn(
              "mb-6 flex justify-center lg:hidden",
              isRegister && "mb-4 sm:mb-5 max-[500px]:landscape:mb-2",
            )}
          >
            <AuthWordmark compact />
          </div>
          <div
            className={cn(
              "auth-form-shell mx-auto w-full min-w-0 max-w-full",
              isRegister
                ? "auth-form-shell--register max-w-lg md:max-w-xl lg:max-w-[min(100%,32rem)]"
                : "max-w-md lg:max-w-[min(100%,28rem)]",
            )}
          >
            {form}
          </div>
        </div>
      </div>
    </div>
  );
}