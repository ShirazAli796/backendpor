"use client";

import * as React from "react";
import { X } from "lucide-react";

export type ModalProps = {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  maxWidthClass?: string;
  children: React.ReactNode;
  footer?: React.ReactNode;
};

export function Modal({
  open,
  onClose,
  title,
  description,
  maxWidthClass = "max-w-lg",
  children,
  footer,
}: ModalProps) {
  const titleId = React.useId();

  React.useEffect(() => {
    if (!open) return;

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };

    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby={titleId}
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
    >
      {/* Backdrop */}
      <div
        onClick={onClose}
        className="fixed inset-0 bg-slate-950/45 backdrop-blur-[2px] transition-opacity"
      />

      {/* Panel */}
      <div
        className={`relative z-10 flex max-h-[90vh] w-full flex-col overflow-hidden rounded-xl border border-[#CFEAFB] bg-card text-card-foreground shadow-2xl dark:border-border ${maxWidthClass}`}
      >
        <div className="flex items-start justify-between gap-4 border-b border-[#E8F5FE] px-5 py-4 dark:border-border">
          <div>
            <h2
              id={titleId}
              className="text-base font-semibold tracking-tight text-[#0B4F9C] dark:text-foreground"
            >
              {title}
            </h2>
            {description && (
              <p className="mt-0.5 text-xs text-muted-foreground">
                {description}
              </p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close modal"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg border border-transparent text-muted-foreground transition-colors hover:border-[#CFEAFB] hover:bg-[#F2F9FE] hover:text-foreground dark:hover:bg-muted"
          >
            <X className="size-4" />
          </button>
        </div>

        <div className="overflow-y-auto px-5 py-4">{children}</div>

        {footer && (
          <div className="flex items-center justify-end gap-2 border-t border-[#E8F5FE] bg-[#F2F9FE]/50 px-5 py-3 dark:border-border dark:bg-muted/30">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}
