"use client";

import { useEffect } from "react";
import { AnimatePresence, motion } from "motion/react";
import { AlertCircle, CheckCircle2, Info, X } from "lucide-react";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { dismissToast, type Toast } from "@/store/slices/uiSlice";
import { Portal } from "./Portal";

const ICONS = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
};

const TONES = {
  success: "text-[#5EEAD4] bg-[#10B981]/15",
  error: "text-[#FDA4AF] bg-[#F43F5E]/15",
  info: "text-[#C4B5FD] bg-[#8B5CF6]/15",
};

function ToastItem({ toast }: { toast: Toast }) {
  const dispatch = useAppDispatch();
  const Icon = ICONS[toast.tone];

  useEffect(() => {
    const timer = window.setTimeout(() => dispatch(dismissToast(toast.id)), 4600);
    return () => window.clearTimeout(timer);
  }, [dispatch, toast.id]);

  return (
    <motion.div
      layout
      initial={{ opacity: 0, y: 18, scale: 0.96 }}
      animate={{ opacity: 1, y: 0, scale: 1 }}
      exit={{ opacity: 0, y: 8, scale: 0.96 }}
      transition={{ type: "spring", stiffness: 420, damping: 32 }}
      className="pointer-events-auto relative flex w-full items-start gap-3 overflow-hidden rounded-2xl border border-white/10 bg-ink px-4 py-3.5 text-white shadow-lift"
      role="status"
    >
      <span className={`mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full ${TONES[toast.tone]}`}>
        <Icon className="h-4 w-4" />
      </span>
      <div className="min-w-0 flex-1 pr-4">
        <p className="text-[13px] font-semibold leading-snug">{toast.message}</p>
        {toast.description ? <p className="mt-0.5 text-xs leading-relaxed text-white/60">{toast.description}</p> : null}
      </div>
      <button
        type="button"
        onClick={() => dispatch(dismissToast(toast.id))}
        className="absolute right-2.5 top-2.5 grid h-6 w-6 place-items-center rounded-full text-white/50 transition-colors hover:bg-white/10 hover:text-white"
        aria-label="Dismiss notification"
      >
        <X className="h-3.5 w-3.5" />
      </button>
      <motion.span
        className="absolute bottom-0 left-0 h-[2px] bg-gradient-to-r from-primary via-[#9B8CFF] to-coral"
        initial={{ width: "100%" }}
        animate={{ width: "0%" }}
        transition={{ duration: 4.6, ease: "linear" }}
      />
    </motion.div>
  );
}

export function ToastHost() {
  const toasts = useAppSelector((state) => state.ui.toasts);

  return (
    <Portal>
      <div className="pointer-events-none fixed inset-x-0 bottom-0 z-[120] flex flex-col items-center gap-2 px-3 pb-3 sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[380px] sm:items-stretch sm:p-0">
        <AnimatePresence initial={false}>
          {toasts.map((toast) => (
            <ToastItem key={toast.id} toast={toast} />
          ))}
        </AnimatePresence>
      </div>
    </Portal>
  );
}
