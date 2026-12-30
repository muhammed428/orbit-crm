"use client";

import { useEffect, type ReactNode } from "react";
import { AnimatePresence, motion } from "motion/react";
import { X } from "lucide-react";
import { cx } from "@/lib/format";
import { Portal } from "./Portal";

export interface SlideOverProps {
  open: boolean;
  onClose: () => void;
  title: string;
  subtitle?: string;
  children: ReactNode;
  footer?: ReactNode;
  widthClassName?: string;
}

export function SlideOver({ open, onClose, title, subtitle, children, footer, widthClassName }: SlideOverProps) {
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
          <div className="fixed inset-0 z-[85]" role="dialog" aria-modal="true" aria-label={title}>
            <motion.div
              className="absolute inset-0 bg-ink/45 backdrop-blur-[3px]"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={onClose}
            />
            <motion.aside
              initial={{ x: "100%" }}
              animate={{ x: 0 }}
              exit={{ x: "100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 36 }}
              className={cx(
                "absolute inset-y-0 right-0 flex w-full flex-col bg-paper shadow-lift sm:w-[92vw]",
                widthClassName ?? "sm:max-w-[580px]",
              )}
            >
              <div className="flex shrink-0 items-center justify-between gap-3 border-b border-line bg-white/80 px-5 py-4 backdrop-blur-md sm:px-6">
                <div className="min-w-0">
                  {subtitle ? (
                    <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-primary">{subtitle}</p>
                  ) : null}
                  <h2 className="truncate font-display text-lg font-extrabold tracking-[-0.025em] text-ink">{title}</h2>
                </div>
                <button
                  type="button"
                  onClick={onClose}
                  aria-label="Close panel"
                  className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-line bg-white text-ink-soft transition-colors hover:bg-paper-2 hover:text-ink"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
              <div className="scrollbar-thin min-h-0 flex-1 overflow-y-auto">{children}</div>
              {footer ? (
                <div className="safe-bottom shrink-0 border-t border-line bg-white/85 px-5 py-4 backdrop-blur-md sm:px-6">
                  {footer}
                </div>
              ) : null}
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </Portal>
  );
}
