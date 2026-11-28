import { BRAND } from "@/lib/constants";
import { cn } from "@/lib/cn";
import { TrustLogoMark } from "@/components/TrustLogoMark";

export function BankLogo({
  centered,
  light,
  onCard,
  size = "md",
}: {
  centered?: boolean;
  light?: boolean;
  /** White wordmark on navy ATM card */
  onCard?: boolean;
  size?: "sm" | "md" | "lg";
}) {
  const iconSize =
    size === "lg" ? "h-11 w-11" : size === "sm" ? "h-8 w-8" : "h-9 w-9";

  return (
    <div
      className={cn("flex items-center gap-2.5", centered && "justify-center")}
    >
      <TrustLogoMark className={iconSize} onDark={onCard || light} />
      <LogoText
        light={light}
        onCard={onCard}
        size={size === "lg" ? "md" : size}
      />
    </div>
  );
}

function LogoText({
  light,
  onCard,
  size,
}: {
  light?: boolean;
  onCard?: boolean;
  size: "sm" | "md";
}) {
  return (
    <div
      className={cn(
        "leading-tight",
        onCard ? "text-white" : light ? "text-white" : "text-trust-primary",
      )}
    >
      <span
        className={cn(
          "font-bold tracking-tight",
          size === "sm" ? "text-sm" : "text-base",
        )}
      >
        {BRAND.name}
      </span>
      <span
        className={cn(
          "ml-1.5 text-[10px] font-extrabold tracking-[0.24em]",
          onCard || light ? "text-blue-100" : "text-trust-primary/85",
        )}
      >
        {BRAND.tagline}
      </span>
    </div>
  );
}
