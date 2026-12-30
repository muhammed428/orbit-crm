import {
  Briefcase,
  CalendarDays,
  CheckCircle2,
  CircleX,
  Mail,
  MessageCircle,
  MoveRight,
  Phone,
  Sparkles,
  StickyNote,
  Target,
  Trophy,
  UserPlus,
  type LucideIcon,
} from "lucide-react";
import type { ActivityType } from "@/lib/types";

export interface ActivityVisual {
  icon: LucideIcon;
  tile: string;
}

export function activityVisual(type: ActivityType): ActivityVisual {
  switch (type) {
    case "deal_won":
      return { icon: Trophy, tile: "bg-[#E7F8F1] text-[#047857]" };
    case "deal_lost":
      return { icon: CircleX, tile: "bg-[#FFF1F2] text-[#BE123C]" };
    case "stage_changed":
      return { icon: MoveRight, tile: "bg-lilac text-primary-deep" };
    case "task_completed":
      return { icon: CheckCircle2, tile: "bg-[#E7F8F1] text-[#047857]" };
    case "task_created":
      return { icon: CalendarDays, tile: "bg-[#FFF6E5] text-[#B45309]" };
    case "lead_converted":
      return { icon: Sparkles, tile: "bg-[#FFF0EA] text-[#C2410C]" };
    case "contact_created":
      return { icon: UserPlus, tile: "bg-lilac text-primary-deep" };
    case "lead_created":
      return { icon: Target, tile: "bg-[#ECF5FF] text-[#1668C7]" };
    case "deal_created":
      return { icon: Briefcase, tile: "bg-[#FFF6E5] text-[#B45309]" };
    case "call":
      return { icon: Phone, tile: "bg-[#ECF5FF] text-[#1668C7]" };
    case "email":
      return { icon: Mail, tile: "bg-lilac text-primary-deep" };
    case "meeting":
      return { icon: CalendarDays, tile: "bg-[#FFF6E5] text-[#B45309]" };
    case "whatsapp":
      return { icon: MessageCircle, tile: "bg-[#E7F8F1] text-[#047857]" };
    case "note":
    default:
      return { icon: StickyNote, tile: "bg-[#FFF6E5] text-[#B45309]" };
  }
}
