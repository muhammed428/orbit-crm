"use client";

import { forwardRef, type ButtonHTMLAttributes } from "react";
import { Loader2 } from "lucide-react";
import { cx } from "@/lib/format";

type Variant = "primary" | "secondary" | "ghost" | "danger" | "dark" | "coral" | "soft";
type Size = "sm" | "md" | "lg" | "icon" | "icon-sm";

const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-primary text-white shadow-[0_10px_24px_-12px_rgba(91,75,255,0.75)] hover:bg-primary-deep active:translate-y-px",
  secondary:
    "bg-white text-ink border border-line-strong shadow-[0_1px_2px_rgba(20,19,26,0.04)] hover:bg-paper hover:border-ink/20",
  ghost: "bg-transparent text-ink-soft hover:bg-ink/[0.05] hover:text-ink",
  danger: "bg-rose text-white shadow-[0_10px_24px_-12px_rgba(244,63,94,0.7)] hover:bg-[#e11d48]",
  dark: "bg-ink text-white hover:bg-ink-2 shadow-[0_10px_24px_-12px_rgba(20,19,26,0.6)]",
  coral: "bg-coral text-white shadow-[0_10px_24px_-12px_rgba(255,107,74,0.75)] hover:bg-[#f85b39]",
  soft: "bg-lilac text-primary-deep hover:bg-lilac-2",
};

const SIZES: Record<Size, string> = {
  sm: "h-8 px-3 text-[12.5px] gap-1.5 rounded-[10px]",
  md: "h-10 px-4 text-[13.5px] gap-2 rounded-xl",
  lg: "h-12 px-5 text-sm gap-2 rounded-[14px]",
  icon: "h-10 w-10 rounded-xl",
  "icon-sm": "h-8 w-8 rounded-[10px]",
};

export interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  size?: Size;
  loading?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(function Button(
  { variant = "primary", size = "md", loading = false, className, children, disabled, type = "button", ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      disabled={disabled || loading}
      className={cx(
        "inline-flex shrink-0 items-center justify-center whitespace-nowrap font-semibold transition-all duration-150 outline-none focus-visible:ring-2 focus-visible:ring-primary/50 focus-visible:ring-offset-2 focus-visible:ring-offset-paper disabled:cursor-not-allowed disabled:opacity-55",
        VARIANTS[variant],
        SIZES[size],
        className,
      )}
      {...rest}
    >
      {loading ? <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" /> : null}
      {children}
    </button>
  );
});
