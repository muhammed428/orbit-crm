"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Bell,
  CheckCircle2,
  ChevronDown,
  Clock,
  LogOut,
  Menu,
  RefreshCw,
  Search,
} from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { TaskTypeTile } from "@/components/ui/Badges";
import { Skeleton } from "@/components/ui/Skeleton";
import { apiFetch, errorMessage } from "@/lib/http";
import { dueMeta } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { openMobileNav, setCommandOpen } from "@/store/slices/uiSlice";
import { logout } from "@/store/slices/sessionSlice";
import type { Task } from "@/lib/types";

const PAGE_TITLES: Array<[string, string]> = [
  ["/dashboard", "Dashboard"],
  ["/contacts", "Contacts"],
  ["/leads", "Leads"],
  ["/pipeline", "Pipeline"],
  ["/tasks", "Tasks"],
  ["/reports", "Reports"],
];

function titleFor(pathname: string): string {
  const match = PAGE_TITLES.find(([href]) => pathname === href || pathname.startsWith(`${href}/`));
  return match ? match[1] : "Orbit CRM";
}

export function Topbar() {
  const pathname = usePathname();
  const router = useRouter();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.session.user);
  const overdue = useAppSelector((state) => state.stats.data?.tasks.overdue ?? 0);

  const [notifOpen, setNotifOpen] = useState(false);
  const [userOpen, setUserOpen] = useState(false);
  const [overdueTasks, setOverdueTasks] = useState<Task[] | null>(null);
  const [notifLoading, setNotifLoading] = useState(false);
  const [notifError, setNotifError] = useState<string | null>(null);
  const [loggingOut, setLoggingOut] = useState(false);

  const bellRef = useRef<HTMLDivElement>(null);
  const userRef = useRef<HTMLDivElement>(null);

  // Close popovers on outside click / Escape.
  useEffect(() => {
    if (!notifOpen && !userOpen) return;
    const onDown = (event: MouseEvent) => {
      const target = event.target as Node;
      if (notifOpen && bellRef.current && !bellRef.current.contains(target)) setNotifOpen(false);
      if (userOpen && userRef.current && !userRef.current.contains(target)) setUserOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setNotifOpen(false);
        setUserOpen(false);
      }
    };
    document.addEventListener("mousedown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [notifOpen, userOpen]);

  const loadOverdue = async () => {
    setNotifLoading(true);
    setNotifError(null);
    try {
      const data = await apiFetch<{ tasks: Task[] }>("/api/tasks?filter=overdue");
      setOverdueTasks(data.tasks);
    } catch (error) {
      setNotifError(errorMessage(error));
    } finally {
      setNotifLoading(false);
    }
  };

  const toggleNotifications = () => {
    const next = !notifOpen;
    setUserOpen(false);
    setNotifOpen(next);
    if (next) void loadOverdue();
  };

  const handleLogout = async () => {
    setLoggingOut(true);
    await dispatch(logout());
    router.replace("/login");
  };

  return (
    <header className="sticky top-0 z-40 border-b border-line bg-paper/85 backdrop-blur-xl">
      <div className="flex h-[68px] items-center gap-2.5 px-4 sm:gap-3 sm:px-6 lg:px-8">
        <button
          type="button"
          onClick={() => dispatch(openMobileNav())}
          aria-label="Open navigation menu"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-white text-ink-soft shadow-[0_1px_2px_rgba(20,19,26,0.04)] transition-colors hover:bg-paper-2 hover:text-ink lg:hidden"
        >
          <Menu className="h-[18px] w-[18px]" />
        </button>

        <h1 className="min-w-0 flex-1 truncate font-display text-[20px] font-extrabold tracking-[-0.03em] text-ink sm:text-[23px]">
          {titleFor(pathname)}
        </h1>

        {/* Global search trigger */}
        <button
          type="button"
          onClick={() => dispatch(setCommandOpen(true))}
          className="group hidden h-10 w-[250px] items-center gap-2.5 rounded-xl border border-line bg-white px-3.5 text-left text-[13px] text-muted shadow-[0_1px_2px_rgba(20,19,26,0.03)] transition-all hover:border-ink/20 hover:shadow-soft md:flex xl:w-[310px]"
          aria-label="Open global search"
        >
          <Search className="h-4 w-4 shrink-0 text-muted transition-colors group-hover:text-primary" />
          <span className="flex-1 truncate">Search contacts, leads, deals…</span>
          <kbd className="rounded-md border border-line bg-paper px-1.5 py-0.5 font-sans text-[10px] font-semibold tracking-wide text-muted">
            ⌘K
          </kbd>
        </button>

        <button
          type="button"
          onClick={() => dispatch(setCommandOpen(true))}
          aria-label="Search"
          className="grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-white text-ink-soft transition-colors hover:bg-paper-2 hover:text-ink md:hidden"
        >
          <Search className="h-[18px] w-[18px]" />
        </button>

        {/* Notifications */}
        <div className="relative" ref={bellRef}>
          <button
            type="button"
            onClick={toggleNotifications}
            aria-label={overdue > 0 ? `Notifications, ${overdue} overdue follow-ups` : "Notifications"}
            aria-expanded={notifOpen}
            className="relative grid h-10 w-10 shrink-0 place-items-center rounded-xl border border-line bg-white text-ink-soft transition-colors hover:bg-paper-2 hover:text-ink"
          >
            <Bell className="h-[18px] w-[18px]" />
            {overdue > 0 ? (
              <span className="absolute -right-1.5 -top-1.5 grid h-[18px] min-w-[18px] place-items-center rounded-full bg-coral px-1 text-[10px] font-bold text-white ring-2 ring-paper">
                {overdue}
              </span>
            ) : null}
          </button>

          {notifOpen ? (
            <div className="fixed inset-x-3 top-[62px] z-50 overflow-hidden rounded-2xl border border-line bg-white shadow-lift sm:absolute sm:inset-x-auto sm:right-0 sm:top-12 sm:w-[350px]">
              <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3.5">
                <div>
                  <p className="font-display text-[14px] font-bold tracking-[-0.02em] text-ink">Follow-up reminders</p>
                  <p className="mt-0.5 text-[11.5px] text-muted">
                    {overdue > 0 ? `${overdue} overdue ${overdue === 1 ? "task needs" : "tasks need"} attention` : "You're all caught up"}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => void loadOverdue()}
                  aria-label="Refresh overdue tasks"
                  className="grid h-8 w-8 place-items-center rounded-full text-muted transition-colors hover:bg-paper hover:text-ink"
                >
                  <RefreshCw className={`h-3.5 w-3.5 ${notifLoading ? "animate-spin" : ""}`} />
                </button>
              </div>

              <div className="scrollbar-thin max-h-[310px] overflow-y-auto p-2">
                {notifLoading && !overdueTasks ? (
                  <div className="space-y-2 p-1">
                    {[0, 1, 2].map((item) => (
                      <div key={item} className="flex items-center gap-3 rounded-xl px-2 py-2.5">
                        <Skeleton className="h-9 w-9 rounded-xl" />
                        <div className="flex-1 space-y-2">
                          <Skeleton className="h-3 w-4/5" />
                          <Skeleton className="h-2.5 w-20" />
                        </div>
                      </div>
                    ))}
                  </div>
                ) : notifError ? (
                  <div className="px-3 py-6 text-center">
                    <p className="text-[12.5px] text-muted">{notifError}</p>
                    <button
                      type="button"
                      onClick={() => void loadOverdue()}
                      className="mt-2 text-[12.5px] font-semibold text-primary hover:underline"
                    >
                      Try again
                    </button>
                  </div>
                ) : overdueTasks && overdueTasks.length > 0 ? (
                  <ul className="space-y-0.5">
                    {overdueTasks.slice(0, 5).map((task) => {
                      const due = dueMeta(task.dueDate, task.completed);
                      return (
                        <li key={task.id} className="flex items-start gap-3 rounded-xl px-2 py-2.5 transition-colors hover:bg-paper/80">
                          <TaskTypeTile type={task.type} className="h-8 w-8 rounded-[10px]" />
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-[12.5px] font-semibold leading-snug text-ink">{task.title}</p>
                            <span className="mt-1 inline-flex items-center gap-1 rounded-full bg-rose/10 px-2 py-0.5 text-[10.5px] font-semibold text-rose">
                              <Clock className="h-3 w-3" />
                              {due.label}
                            </span>
                          </div>
                        </li>
                      );
                    })}
                  </ul>
                ) : (
                  <div className="flex flex-col items-center px-4 py-8 text-center">
                    <span className="mb-2.5 grid h-10 w-10 place-items-center rounded-full bg-[#E7F8F1] text-[#047857]">
                      <CheckCircle2 className="h-5 w-5" />
                    </span>
                    <p className="text-[13px] font-semibold text-ink">Nothing overdue</p>
                    <p className="mt-1 text-[12px] text-muted">Every follow-up is on schedule.</p>
                  </div>
                )}
              </div>

              <div className="border-t border-line bg-paper/60 p-2">
                <Link
                  href="/tasks?filter=overdue"
                  onClick={() => setNotifOpen(false)}
                  className="flex h-9 items-center justify-center rounded-xl text-[12.5px] font-semibold text-primary transition-colors hover:bg-lilac"
                >
                  Open overdue tasks
                </Link>
              </div>
            </div>
          ) : null}
        </div>

        <span className="mx-0.5 hidden h-6 w-px bg-line sm:block" aria-hidden="true" />

        {/* User menu */}
        <div className="relative" ref={userRef}>
          <button
            type="button"
            onClick={() => {
              setNotifOpen(false);
              setUserOpen((open) => !open);
            }}
            aria-label="Account menu"
            aria-expanded={userOpen}
            className="flex h-10 shrink-0 items-center gap-2 rounded-xl border border-line bg-white p-1 pr-1.5 shadow-[0_1px_2px_rgba(20,19,26,0.04)] transition-all hover:border-ink/20 sm:pr-2.5"
          >
            <Avatar name={user?.name ?? "Orbit User"} size="sm" />
            <span className="hidden text-left leading-tight sm:block">
              <span className="block max-w-[108px] truncate text-[12.5px] font-semibold text-ink">
                {user?.name ?? "Account"}
              </span>
              <span className="block text-[10.5px] text-muted">{user?.role ?? "Member"}</span>
            </span>
            <ChevronDown className={`hidden h-3.5 w-3.5 text-muted transition-transform sm:block ${userOpen ? "rotate-180" : ""}`} />
          </button>

          {userOpen ? (
            <div className="absolute right-0 top-12 z-50 w-[264px] overflow-hidden rounded-2xl border border-line bg-white shadow-lift">
              <div className="flex items-center gap-3 border-b border-line px-4 py-4">
                <Avatar name={user?.name ?? "Orbit User"} size="lg" />
                <div className="min-w-0">
                  <p className="truncate font-display text-[14px] font-bold tracking-[-0.02em] text-ink">
                    {user?.name ?? "Orbit member"}
                  </p>
                  <p className="truncate text-[11.5px] text-muted">{user?.email ?? "—"}</p>
                  <span className="mt-1.5 inline-flex rounded-full bg-lilac px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-primary-deep">
                    {user?.role ?? "Member"}
                  </span>
                </div>
              </div>
              <div className="p-2">
                <button
                  type="button"
                  onClick={() => void handleLogout()}
                  disabled={loggingOut}
                  className="flex h-10 w-full items-center gap-2.5 rounded-xl px-3 text-[13px] font-semibold text-ink-soft transition-colors hover:bg-rose/5 hover:text-rose disabled:opacity-60"
                >
                  <LogOut className="h-4 w-4" />
                  {loggingOut ? "Signing out…" : "Sign out"}
                </button>
              </div>
            </div>
          ) : null}
        </div>
      </div>
    </header>
  );
}
