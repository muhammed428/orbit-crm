import { cx } from "@/lib/format";

export function OrbitMark({ className }: { className?: string }) {
  return (
    <span
      className={cx(
        "relative grid shrink-0 place-items-center overflow-hidden rounded-[13px] shadow-[0_8px_20px_-8px_rgba(91,75,255,0.8)]",
        className ?? "h-9 w-9",
      )}
      style={{ background: "linear-gradient(140deg, #7A6BFF 0%, #4B3BE8 52%, #FF6B4A 135%)" }}
      aria-hidden="true"
    >
      <span className="absolute -right-2 -top-2 h-5 w-5 rounded-full bg-white/25 blur-[6px]" />
      <svg viewBox="0 0 40 40" className="relative h-[72%] w-[72%]" fill="none">
        <g transform="rotate(-28 20 20)">
          <ellipse cx="20" cy="20" rx="15" ry="7.2" stroke="white" strokeWidth="2.4" strokeOpacity="0.95" />
          <ellipse cx="20" cy="20" rx="15" ry="7.2" stroke="white" strokeWidth="2.4" strokeOpacity="0.35" transform="rotate(58 20 20)" />
        </g>
        <circle cx="20" cy="20" r="4.6" fill="white" />
        <circle cx="33" cy="12.5" r="2.4" fill="#FFD9CF" />
      </svg>
    </span>
  );
}

export function Logo({
  compact = false,
  dark = true,
  className,
  markClassName,
}: {
  compact?: boolean;
  dark?: boolean;
  className?: string;
  markClassName?: string;
}) {
  return (
    <span className={cx("inline-flex items-center gap-2.5", className)}>
      <OrbitMark className={markClassName} />
      {!compact && (
        <span className={cx("font-display text-[19px] font-extrabold tracking-[-0.035em]", dark ? "text-white" : "text-ink")}>
          Orbit<span className={dark ? "text-white/60" : "text-muted"}> CRM</span>
        </span>
      )}
    </span>
  );
}
