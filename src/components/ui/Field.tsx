"use client";

import { useId, useState } from "react";
import { ChevronDown, Eye, EyeOff } from "lucide-react";
import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/cn";

type FieldProps = React.InputHTMLAttributes<HTMLInputElement> & {
  /** Catalog key, or final text when rawLabel is true */
  label: string;
  labelVars?: Record<string, string | number>;
  /** Show label verbatim (already localized or dynamic). */
  rawLabel?: boolean;
  error?: string;
};

export function Field({
  label,
  labelVars,
  rawLabel,
  error,
  className,
  id,
  placeholder: _placeholder,
  type,
  ...props
}: FieldProps) {
  const { t } = useI18n();
  const uid = useId();
  const fieldId = id ?? `${props.name ?? "field"}-${uid}`;
  const labelText = rawLabel ? label : t(label, labelVars);
  const isPassword = type === "password";
  const [passwordVisible, setPasswordVisible] = useState(false);
  const inputType = isPassword ? (passwordVisible ? "text" : "password") : type;

  const inputClassName = cn(
    "w-full rounded-[8px] border border-[color:var(--trust-border-strong)] bg-trust-chrome px-3 py-2 text-sm text-foreground outline-none transition",
    "focus:border-trust-primary focus:ring-2 focus:ring-trust-primary/20",
    error && "border-red-400 focus:border-red-500 focus:ring-red-200",
    isPassword && "pr-11",
    className,
  );

  return (
    <div className="py-2">
      <label htmlFor={fieldId} className="text-sm font-medium text-foreground/90">
        {labelText}
      </label>
      {isPassword ? (
        <div className="relative mt-1.5">
          <input
            id={fieldId}
            type={inputType}
            aria-invalid={error ? true : undefined}
            aria-describedby={error ? `${fieldId}-error` : undefined}
            className={inputClassName}
            {...props}
          />
          <button
            type="button"
            className="absolute right-1 top-1/2 flex h-9 w-9 -translate-y-1/2 items-center justify-center rounded-[8px] border-0 bg-transparent text-trust-muted transition-colors hover:bg-trust-chrome-muted hover:text-foreground"
            onClick={() => setPasswordVisible((v) => !v)}
            aria-pressed={passwordVisible}
            aria-label={passwordVisible ? t("Hide password") : t("Show password")}
          >
            {passwordVisible ? (
              <EyeOff className="h-4 w-4 text-trust-muted" aria-hidden />
            ) : (
              <Eye className="h-4 w-4 text-trust-muted" aria-hidden />
            )}
          </button>
        </div>
      ) : (
        <input
          id={fieldId}
          type={inputType}
          aria-invalid={error ? true : undefined}
          aria-describedby={error ? `${fieldId}-error` : undefined}
          className={cn(inputClassName, "mt-1.5")}
          {...props}
        />
      )}
      {error && (
        <p id={`${fieldId}-error`} className="mt-1 text-xs text-red-600">
          {t(error)}
        </p>
      )}
    </div>
  );
}

type SelectFieldProps = React.SelectHTMLAttributes<HTMLSelectElement> & {
  label: string;
  labelVars?: Record<string, string | number>;
  rawLabel?: boolean;
  options: { value: string; label: string }[];
};

export function SelectField({
  label,
  labelVars,
  rawLabel,
  options,
  className,
  id,
  ...props
}: SelectFieldProps) {
  const { t } = useI18n();
  const uid = useId();
  const fieldId = id ?? `${props.name ?? "select"}-${uid}`;
  const labelText = rawLabel ? label : t(label, labelVars);

  return (
    <div className="py-2">
      <label htmlFor={fieldId} className="text-sm font-medium text-foreground/90">
        {labelText}
      </label>
      <div className="trust-select-wrap relative mt-1.5">
        <select
          id={fieldId}
          className={cn(
            "trust-select w-full cursor-pointer rounded-[8px] border border-[color:var(--trust-border-strong)] bg-trust-chrome py-2.5 pl-3 pr-[3.25rem] text-sm text-foreground outline-none transition sm:pr-14",
            "focus:border-trust-primary focus:ring-2 focus:ring-trust-primary/20",
            "hover:bg-trust-chrome-muted/80",
            className,
          )}
          {...props}
        >
          {options.map((o) => (
            <option key={o.value} value={o.value}>
              {t(o.label)}
            </option>
          ))}
        </select>
        <span className="trust-select-chevron pointer-events-none" aria-hidden>
          <ChevronDown className="h-4 w-4" strokeWidth={2.25} />
        </span>
      </div>
    </div>
  );
}