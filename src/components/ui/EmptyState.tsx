import type { LucideIcon } from "lucide-react";
import type { ReactNode } from "react";
import { cx } from "@/lib/format";

export function EmptyState({
  icon: Icon,
  title,
  description,
  action,
  className,
  tone = "default",
}: {
  icon: LucideIcon;
  title: string;
  description: string;
  action?: ReactNode;
  className?: string;
  tone?: "default" | "compact";
}) {
  return (
    <div
      className={cx(
        "flex flex-col items-center justify-center px-6 text-center",
        tone === "compact" ? "py-8" : "py-14",
        className,
      )}
    >
      <span className="relative mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-lilac text-primary">
        <span className="absolute inset-0 rounded-2xl bg-dots-primary opacity-60" aria-hidden="true" />
        <Icon className="relative h-6 w-6" />
      </span>
      <h3 className="font-display text-[16px] font-bold tracking-[-0.02em] text-ink">{title}</h3>
      <p className="mt-1.5 max-w-[320px] text-[13px] leading-relaxed text-muted">{description}</p>
      {action ? <div className="mt-5">{action}</div> : null}
    </div>
  );
}
