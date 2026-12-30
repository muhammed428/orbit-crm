"use client";

import { useEffect, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { cx } from "@/lib/format";
import { Portal } from "./Portal";

const WIDTHS = {
  sm: "sm:max-w-md",
  md: "sm:max-w-lg",
  lg: "sm:max-w-2xl",
  xl: "sm:max-w-3xl",
} as const;

export interface ModalProps {
  open: boolean;
  onClose: () => void;
  title: string;
  description?: string;
  eyebrow?: string;
  children: ReactNode;
  footer?: ReactNode;
  size?: keyof typeof WIDTHS;
  /** Full-height app sheet on phones (default true), compact bottom sheet when false. */
  mobileFull?: boolean;
  bodyClassName?: string;
}

export function Modal({
  open,
  onClose,
  title,
  description,
  eyebrow,
  children,
  footer,
  size = "md",
  mobileFull = true,
  bodyClassName,
}: ModalProps) {
  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, [open, onClose]);

  return (
    <Portal>
      <AnimatePresence>
        {open ? (
          <div
            className="fixed inset-0 z-[90] flex items-end justify-center sm:items-center sm:p-5"
            role="dialog"
            aria-modal="true"
            aria-label={title}
          >
            <motion.div
              className="absolute inset-0 bg-ink/45 backdrop-blur-[3px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.18 }}
              onClick={onClose}
            />
            <motion.div
              initial={{ opacity: 0, y: 28, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 18, scale: 0.98 }}
              transition={{ type: "spring", stiffness: 420, damping: 34 }}
              className={cx(
                "relative flex w-full flex-col overflow-hidden bg-white shadow-lift",
                WIDTHS[size],
                mobileFull
                  ? "h-[100dvh] sm:h-auto sm:max-h-[min(88dvh,840px)] sm:rounded-3xl"
                  : "max-h-[92dvh] rounded-t-3xl sm:rounded-3xl",
              )}
            >
              <div className="flex items-start justify-between gap-4 border-b border-line px-5 py-4 sm:px-6 sm:py-5">
                <div className="min-w-0">
                  {eyebrow ? (
                    <p className="mb-1 text-[11px] font-bold uppercase tracking-[0.14em] text-primary">{eyebrow}</p>
                  ) : null}
                  <h2 className="font-display text-[19px] font-extrabold leading-tight tracking-[-0.025em] text-ink sm:text-[21px]">
                    {title}
                  </h2>
                  {description ? <p className="mt-1 text-[13px] leading-relaxed text-muted">{description}</p> : null}
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close dialog"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-paper text-ink-soft transition-colors hover:bg-paper-2 hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className={cx("scrollbar-thin min-h-0 flex-1 overflow-y-auto px-5 py-5 sm:px-6", bodyClassName)}>
                {children}
              </div>

              {footer ? (
                <div className="safe-bottom flex items-center justify-end gap-2 border-t border-line bg-paper/70 px-5 py-4 sm:rounded-b-3xl sm:px-6">
                  {footer}
                </div>
              ) : null}
            </motion.div>
          </div>
        ) : null}
      </AnimatePresence>
    </Portal>
  );
}
