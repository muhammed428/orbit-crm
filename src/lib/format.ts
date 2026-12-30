import { daysFromToday, startOfDay, endOfDay } from "./dates";

const inrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

const compactInrFormatter = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  notation: "compact",
  maximumFractionDigits: 2,
});

const numberFormatter = new Intl.NumberFormat("en-IN");

export function formatINR(value: number): string {
  return inrFormatter.format(Math.round(value));
}

export function formatCompactINR(value: number): string {
  if (Math.abs(value) < 1000) return inrFormatter.format(Math.round(value));
  return compactInrFormatter.format(value);
}

export function formatNumber(value: number): string {
  return numberFormatter.format(value);
}

export function formatDate(value: string | Date, withYear = true): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  return d.toLocaleDateString("en-IN", {
    day: "numeric",
    month: "short",
    ...(withYear ? { year: "numeric" } : {}),
  });
}

export function formatTime(value: string | Date): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "";
  return d.toLocaleTimeString("en-IN", { hour: "numeric", minute: "2-digit" });
}

export function formatDateTime(value: string | Date): string {
  return `${formatDate(value, false)} · ${formatTime(value)}`;
}

export function formatMonthYear(date: Date): string {
  return date.toLocaleDateString("en-IN", { month: "long", year: "numeric" });
}

export function formatRelative(value: string | Date): string {
  const d = new Date(value);
  if (Number.isNaN(d.getTime())) return "—";
  const diff = Date.now() - d.getTime();
  const future = diff < 0;
  const abs = Math.abs(diff);
  const mins = Math.floor(abs / 60000);
  if (mins < 1) return "Just now";
  if (mins < 60) return future ? `in ${mins}m` : `${mins}m ago`;
  const hours = Math.floor(mins / 60);
  if (hours < 24) return future ? `in ${hours}h` : `${hours}h ago`;
  const days = Math.floor(hours / 24);
  if (days === 1) return future ? "Tomorrow" : "Yesterday";
  if (days < 7) return future ? `in ${days}d` : `${days}d ago`;
  return formatDate(d, false);
}

export type DueTone = "overdue" | "today" | "upcoming" | "done";

export function dueMeta(dueDate: string, completed: boolean): { label: string; tone: DueTone } {
  const due = new Date(dueDate);
  const now = new Date();
  if (completed) return { label: formatDate(due, false), tone: "done" };
  if (due.getTime() < startOfDay(now).getTime()) {
    const days = Math.abs(daysFromToday(due, now));
    return { label: days <= 1 ? "Yesterday" : `${days}d overdue`, tone: "overdue" };
  }
  if (due.getTime() <= endOfDay(now).getTime()) {
    return { label: `Today · ${formatTime(due)}`, tone: "today" };
  }
  const days = daysFromToday(due, now);
  if (days === 1) return { label: `Tomorrow · ${formatTime(due)}`, tone: "upcoming" };
  if (days <= 6) return { label: `${formatDate(due, false)} · ${formatTime(due)}`, tone: "upcoming" };
  return { label: formatDate(due, false), tone: "upcoming" };
}

export function getInitials(name: string): string {
  const parts = name.trim().split(/\s+/).filter(Boolean);
  if (parts.length === 0) return "?";
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0]}${parts[parts.length - 1][0]}`.toUpperCase();
}

const AVATAR_GRADIENTS = [
  "linear-gradient(135deg, #5B4BFF 0%, #8B7BFF 100%)",
  "linear-gradient(135deg, #FF6B4A 0%, #FF9A6B 100%)",
  "linear-gradient(135deg, #0E9F7A 0%, #34D3A6 100%)",
  "linear-gradient(135deg, #4338CA 0%, #7C6BFF 100%)",
  "linear-gradient(135deg, #E0508A 0%, #FF8FAE 100%)",
  "linear-gradient(135deg, #D97706 0%, #FBBF24 100%)",
  "linear-gradient(135deg, #0E7490 0%, #38BDF8 100%)",
  "linear-gradient(135deg, #7C3AED 0%, #C084FC 100%)",
];

export function avatarGradient(seed: string): string {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) >>> 0;
  return AVATAR_GRADIENTS[hash % AVATAR_GRADIENTS.length];
}

export function cx(...classes: Array<string | false | null | undefined>): string {
  return classes.filter(Boolean).join(" ");
}

export function downloadCSV(filename: string, rows: Array<Array<string | number>>): void {
  const csv = rows
    .map((row) =>
      row
        .map((cell) => {
          const text = String(cell ?? "");
          return /[",\n\r]/.test(text) ? `"${text.replace(/"/g, '""')}"` : text;
        })
        .join(","),
    )
    .join("\r\n");
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
