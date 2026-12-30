import { avatarGradient, cx, getInitials } from "@/lib/format";

const SIZES = {
  xs: "h-6 w-6 text-[9px]",
  sm: "h-8 w-8 text-[10.5px]",
  md: "h-10 w-10 text-xs",
  lg: "h-12 w-12 text-sm",
  xl: "h-16 w-16 text-lg",
  "2xl": "h-20 w-20 text-2xl",
} as const;

export type AvatarSize = keyof typeof SIZES;

export function Avatar({
  name,
  size = "md",
  className,
  ring = false,
}: {
  name: string;
  size?: AvatarSize;
  className?: string;
  ring?: boolean;
}) {
  return (
    <span
      className={cx(
        "inline-grid shrink-0 select-none place-items-center rounded-full font-display font-bold tracking-[-0.02em] text-white",
        SIZES[size],
        ring && "ring-2 ring-white",
        className,
      )}
      style={{ background: avatarGradient(name) }}
      aria-hidden="true"
    >
      {getInitials(name)}
    </span>
  );
}
