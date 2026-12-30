import type { Task, TaskFilter } from "./types";

export function startOfDay(date: Date | string | number): Date {
  const d = new Date(date);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 0, 0, 0, 0);
}

export function endOfDay(date: Date | string | number): Date {
  const d = new Date(date);
  return new Date(d.getFullYear(), d.getMonth(), d.getDate(), 23, 59, 59, 999);
}

export function addDays(date: Date, days: number): Date {
  const d = new Date(date);
  d.setDate(d.getDate() + days);
  return d;
}

export function isSameDay(a: Date | string, b: Date | string): boolean {
  const da = new Date(a);
  const db = new Date(b);
  return (
    da.getFullYear() === db.getFullYear() &&
    da.getMonth() === db.getMonth() &&
    da.getDate() === db.getDate()
  );
}

export type TaskBucket = "overdue" | "today" | "upcoming" | "completed";

export function taskBucket(task: Pick<Task, "dueDate" | "completed">, now: Date = new Date()): TaskBucket {
  if (task.completed) return "completed";
  const due = new Date(task.dueDate);
  if (due.getTime() < startOfDay(now).getTime()) return "overdue";
  if (due.getTime() <= endOfDay(now).getTime()) return "today";
  return "upcoming";
}

export function taskMatchesFilter(
  task: Pick<Task, "dueDate" | "completed">,
  filter: TaskFilter,
  now: Date = new Date(),
): boolean {
  if (filter === "all") return true;
  return taskBucket(task, now) === filter;
}

export function toDateInputValue(date: Date | string): string {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

export function toDateTimeLocalValue(date: Date | string): string {
  const d = new Date(date);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  const h = String(d.getHours()).padStart(2, "0");
  const min = String(d.getMinutes()).padStart(2, "0");
  return `${y}-${m}-${day}T${h}:${min}`;
}

export function parseDateOnly(value: string): Date {
  const [y, m, d] = value.split("-").map(Number);
  if (!y || !m || !d) return new Date(value);
  return new Date(y, m - 1, d, 12, 0, 0, 0);
}

/** Whole days between today and a date (negative = in the past). */
export function daysFromToday(date: Date | string, now: Date = new Date()): number {
  const a = startOfDay(date).getTime();
  const b = startOfDay(now).getTime();
  return Math.round((a - b) / 86400000);
}
