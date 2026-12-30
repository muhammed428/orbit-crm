import type { HTMLAttributes } from "react";
import { cx } from "@/lib/format";

export function Card({ className, children, ...rest }: HTMLAttributes<HTMLDivElement>) {
  return (
    <div className={cx("rounded-3xl border border-line bg-white shadow-card", className)} {...rest}>
      {children}
    </div>
  );
}
