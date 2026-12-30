"use client";

import { forwardRef, type InputHTMLAttributes, type SelectHTMLAttributes, type TextareaHTMLAttributes, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import { cx } from "@/lib/format";
import { Button } from "./Button";

const fieldBase =
  "w-full rounded-xl border border-line-strong bg-white px-3.5 text-[13.5px] text-ink shadow-[0_1px_2px_rgba(20,19,26,0.03)] transition-all duration-150 outline-none placeholder:text-[#9a95a6] hover:border-ink/20 focus:border-primary focus:ring-4 focus:ring-primary/10 disabled:cursor-not-allowed disabled:bg-paper disabled:opacity-70";

export const Input = forwardRef<HTMLInputElement, InputHTMLAttributes<HTMLInputElement>>(function Input(
  { className, ...rest },
  ref,
) {
  return <input ref={ref} className={cx(fieldBase, "h-11", className)} {...rest} />;
});

export const Textarea = forwardRef<HTMLTextAreaElement, TextareaHTMLAttributes<HTMLTextAreaElement>>(function Textarea(
  { className, ...rest },
  ref,
) {
  return <textarea ref={ref} className={cx(fieldBase, "min-h-[92px] resize-y py-2.5 leading-relaxed", className)} {...rest} />;
});

export const Select = forwardRef<HTMLSelectElement, SelectHTMLAttributes<HTMLSelectElement>>(function Select(
  { className, children, ...rest },
  ref,
) {
  return (
    <div className="relative">
      <select ref={ref} className={cx(fieldBase, "h-11 appearance-none truncate pr-9", className)} {...rest}>
        {children}
      </select>
      <ChevronDown className="pointer-events-none absolute right-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" aria-hidden="true" />
    </div>
  );
});

export function FormActions({
  onCancel,
  saving,
  submitLabel = "Save",
  cancelLabel = "Cancel",
}: {
  onCancel: () => void;
  saving: boolean;
  submitLabel?: string;
  cancelLabel?: string;
}) {
  return (
    <div className="sticky bottom-0 z-10 -mx-5 -mb-5 mt-6 flex items-center justify-end gap-2 border-t border-line bg-white/95 px-5 py-4 backdrop-blur sm:-mx-6 sm:-mb-5 sm:px-6">
      <Button variant="secondary" onClick={onCancel} disabled={saving}>
        {cancelLabel}
      </Button>
      <Button type="submit" loading={saving}>
        {saving ? "Saving…" : submitLabel}
      </Button>
    </div>
  );
}

export function Field({
  label,
  htmlFor,
  error,
  hint,
  required,
  children,
  className,
}: {
  label: string;
  htmlFor?: string;
  error?: string;
  hint?: string;
  required?: boolean;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div className={cx("min-w-0", className)}>
      <label htmlFor={htmlFor} className="mb-1.5 flex items-center gap-1 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-soft">
        {label}
        {required ? <span className="text-coral">*</span> : null}
      </label>
      {children}
      {error ? (
        <p className="mt-1.5 text-xs font-medium text-rose" role="alert">
          {error}
        </p>
      ) : hint ? (
        <p className="mt-1.5 text-xs text-muted">{hint}</p>
      ) : null}
    </div>
  );
}
