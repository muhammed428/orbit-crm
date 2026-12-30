import {
  CalendarDays,
  Mail,
  MessageCircle,
  Phone,
  type LucideIcon,
} from "lucide-react";
import { cx } from "@/lib/format";
import type { DealStage, LeadSource, LeadStatus, TaskType } from "@/lib/types";

export const LEAD_STATUS_META: Record<LeadStatus, { pill: string; dot: string }> = {
  New: { pill: "bg-[#ECF5FF] text-[#1668C7] ring-[#CDE3FF]", dot: "#0EA5E9" },
  Contacted: { pill: "bg-lilac text-primary-deep ring-primary/15", dot: "#5B4BFF" },
  Qualified: { pill: "bg-[#E7F8F1] text-[#047857] ring-[#B9EAD5]", dot: "#10B981" },
  Unqualified: { pill: "bg-[#F3F1ED] text-[#6B6575] ring-line-strong", dot: "#A8A29E" },
};

export const STAGE_META: Record<
  DealStage,
  { pill: string; hex: string; soft: string; columnTint: string; headerText: string }
> = {
  New: {
    pill: "bg-[#ECF5FF] text-[#1668C7] ring-[#CDE3FF]",
    hex: "#0EA5E9",
    soft: "bg-[#F3F9FF]",
    columnTint: "bg-[#F2F6FB]",
    headerText: "text-[#1668C7]",
  },
  Contacted: {
    pill: "bg-lilac text-primary-deep ring-primary/15",
    hex: "#5B4BFF",
    soft: "bg-lilac",
    columnTint: "bg-[#F4F3FC]",
    headerText: "text-primary-deep",
  },
  Proposal: {
    pill: "bg-[#FFF6E5] text-[#B45309] ring-[#FBE0AE]",
    hex: "#F59E0B",
    soft: "bg-[#FFF6E5]",
    columnTint: "bg-[#FAF6EE]",
    headerText: "text-[#B45309]",
  },
  Negotiation: {
    pill: "bg-[#FFF0EA] text-[#C2410C] ring-[#FFD4C6]",
    hex: "#FF6B4A",
    soft: "bg-[#FFF0EA]",
    columnTint: "bg-[#FAF4F1]",
    headerText: "text-[#C2410C]",
  },
  Won: {
    pill: "bg-[#E7F8F1] text-[#047857] ring-[#B9EAD5]",
    hex: "#10B981",
    soft: "bg-[#E7F8F1]",
    columnTint: "bg-[#F0F7F3]",
    headerText: "text-[#047857]",
  },
  Lost: {
    pill: "bg-[#FFF1F2] text-[#BE123C] ring-[#FECDD3]",
    hex: "#F43F5E",
    soft: "bg-[#FFF1F2]",
    columnTint: "bg-[#F8F4F4]",
    headerText: "text-[#BE123C]",
  },
};

export const SOURCE_META: Record<LeadSource, { hex: string; soft: string; text: string }> = {
  Website: { hex: "#0EA5E9", soft: "bg-[#ECF5FF]", text: "text-[#1668C7]" },
  Referral: { hex: "#10B981", soft: "bg-[#E7F8F1]", text: "text-[#047857]" },
  LinkedIn: { hex: "#5B4BFF", soft: "bg-lilac", text: "text-primary-deep" },
  "Cold call": { hex: "#777281", soft: "bg-[#F1F0EE]", text: "text-[#5B5667]" },
  Instagram: { hex: "#E0508A", soft: "bg-[#FDEEF4]", text: "text-[#BE346A]" },
  "Email campaign": { hex: "#F59E0B", soft: "bg-[#FFF6E5]", text: "text-[#B45309]" },
};

export const TASK_TYPE_META: Record<TaskType, { icon: LucideIcon; tile: string; label: string }> = {
  Call: { icon: Phone, tile: "bg-[#ECF5FF] text-[#1668C7]", label: "Call" },
  Email: { icon: Mail, tile: "bg-lilac text-primary-deep", label: "Email" },
  Meeting: { icon: CalendarDays, tile: "bg-[#FFF6E5] text-[#B45309]", label: "Meeting" },
  WhatsApp: { icon: MessageCircle, tile: "bg-[#E7F8F1] text-[#047857]", label: "WhatsApp" },
};

export function LeadStatusPill({ status, className }: { status: LeadStatus; className?: string }) {
  const meta = LEAD_STATUS_META[status];
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ring-1 ring-inset",
        meta.pill,
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.dot }} />
      {status}
    </span>
  );
}

export function StagePill({ stage, className }: { stage: DealStage; className?: string }) {
  const meta = STAGE_META[stage];
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11.5px] font-semibold ring-1 ring-inset",
        meta.pill,
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.hex }} />
      {stage}
    </span>
  );
}

export function SourcePill({ source, className }: { source: LeadSource; className?: string }) {
  const meta = SOURCE_META[source];
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border border-line bg-white px-2.5 py-1 text-[11.5px] font-medium text-ink-soft",
        className,
      )}
    >
      <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: meta.hex }} />
      {source}
    </span>
  );
}

export function TaskTypeTile({ type, className }: { type: TaskType; className?: string }) {
  const meta = TASK_TYPE_META[type];
  const Icon = meta.icon;
  return (
    <span className={cx("grid h-9 w-9 shrink-0 place-items-center rounded-xl", meta.tile, className)}>
      <Icon className="h-[17px] w-[17px]" />
    </span>
  );
}
