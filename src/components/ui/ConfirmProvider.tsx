"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { useI18n } from "@/i18n/provider";
import { cn } from "@/lib/cn";

export type ConfirmOptions = {
  title: string;
  /** English catalog key; passed through t() in the modal. */
  description?: string;
  /** Pre-translated or interpolated copy (not double-translated). */
  descriptionRaw?: string;
  confirmLabel?: string;
  cancelLabel?: string;
  variant?: "default" | "danger";
};

type Pending = ConfirmOptions & {
  resolve: (value: boolean) => void;
};

type ConfirmContextValue = {
  confirm: (options: ConfirmOptions) => Promise<boolean>;
};

const ConfirmContext = createContext<ConfirmContextValue | null>(null);

function ConfirmModalView({
  title,
  description,
  descriptionRaw,
  confirmLabel,
  cancelLabel,
  variant = "default",
  onCancel,
  onConfirm,
}: ConfirmOptions & {
  onCancel: () => void;
  onConfirm: () => void;
}) {
  const { t } = useI18n();
  const titleId = useId();
  const panelRef = useRef<HTMLDivElement>(null);
  const body = descriptionRaw ?? (description ? t(description) : null);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  useEffect(() => {
    panelRef.current?.focus();
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, []);

  return createPortal(
    <div className="trust-confirm-root" role="presentation">
      <button type="button" className="trust-confirm-scrim" aria-label={t("Close")} onClick={onCancel} />
      <div
        ref={panelRef}
        role="alertdialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
        className="trust-confirm-panel"
      >
        <h2 id={titleId} className="text-base font-semibold text-foreground">
          {t(title)}
        </h2>
        {body ? <p className="trust-caption mt-2 leading-relaxed text-foreground/90">{body}</p> : null}
        <div className="mt-5 flex flex-col-reverse gap-2 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={onCancel}
            className="trust-btn min-h-11 flex-1 border border-[color:var(--trust-border)] bg-trust-chrome px-4 py-2.5 text-sm font-semibold text-trust-primary sm:flex-initial"
          >
            {t(cancelLabel ?? "Cancel")}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className={cn(
              "trust-btn min-h-11 flex-1 px-4 py-2.5 text-sm font-semibold text-white sm:flex-initial",
              variant === "danger" ? "bg-red-600 hover:bg-red-700" : "trust-btn-primary bg-trust-primary",
            )}
          >
            {t(confirmLabel ?? (variant === "danger" ? "Delete" : "Confirm"))}
          </button>
        </div>
      </div>
    </div>,
    document.body,
  );
}

export function ConfirmProvider({ children }: { children: ReactNode }) {
  const [pending, setPending] = useState<Pending | null>(null);

  const confirm = useCallback((options: ConfirmOptions) => {
    return new Promise<boolean>((resolve) => {
      setPending({ ...options, resolve });
    });
  }, []);

  const close = useCallback((value: boolean) => {
    setPending((current) => {
      if (current) current.resolve(value);
      return null;
    });
  }, []);

  return (
    <ConfirmContext.Provider value={{ confirm }}>
      {children}
      {pending ? (
        <ConfirmModalView
          title={pending.title}
          description={pending.description}
          descriptionRaw={pending.descriptionRaw}
          confirmLabel={pending.confirmLabel}
          cancelLabel={pending.cancelLabel}
          variant={pending.variant}
          onCancel={() => close(false)}
          onConfirm={() => close(true)}
        />
      ) : null}
    </ConfirmContext.Provider>
  );
}

export function useConfirm() {
  const ctx = useContext(ConfirmContext);
  if (!ctx) {
    throw new Error("useConfirm must be used within ConfirmProvider");
  }
  return ctx.confirm;
}

export function useConfirmOptional() {
  return useContext(ConfirmContext)?.confirm ?? null;
}