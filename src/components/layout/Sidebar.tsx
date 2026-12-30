"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "motion/react";
import {
  ChartNoAxesCombined,
  LayoutDashboard,
  ListTodo,
  PanelLeftClose,
  PanelLeftOpen,
  SquareKanban,
  Target,
  UsersRound,
  X,
  type LucideIcon,
} from "lucide-react";
import { GithubIcon, LinkedinIcon } from "@/components/icons";
import { Logo } from "@/components/Logo";
import { Avatar } from "@/components/ui/Avatar";
import { cx } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { closeMobileNav, toggleSidebar } from "@/store/slices/uiSlice";

interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

const NAV_ITEMS: NavItem[] = [
  { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { href: "/contacts", label: "Contacts", icon: UsersRound },
  { href: "/leads", label: "Leads", icon: Target },
  { href: "/pipeline", label: "Pipeline", icon: SquareKanban },
  { href: "/tasks", label: "Tasks", icon: ListTodo },
  { href: "/reports", label: "Reports", icon: ChartNoAxesCombined },
];

function isActive(pathname: string, href: string): boolean {
  return pathname === href || pathname.startsWith(`${href}/`);
}

function Credit({ collapsed }: { collapsed: boolean }) {
  if (collapsed) {
    return (
      <div className="mt-3 flex flex-col items-center gap-2 text-white/35">
        <a
          href="https://github.com/muhammed428"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Built by Muhammed TP — GitHub profile"
          className="grid h-7 w-7 place-items-center rounded-full transition-colors hover:bg-white/10 hover:text-white"
        >
          <GithubIcon className="h-3.5 w-3.5" />
        </a>
        <a
          href="https://www.linkedin.com/in/muhammed-tp/"
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Muhammed TP on LinkedIn"
          className="grid h-7 w-7 place-items-center rounded-full transition-colors hover:bg-white/10 hover:text-white"
        >
          <LinkedinIcon className="h-3.5 w-3.5" />
        </a>
      </div>
    );
  }

  return (
    <p className="mt-3 px-1 text-center text-[11px] leading-relaxed text-white/35">
      Built by{" "}
      <a
        href="https://github.com/muhammed428"
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-white/60 underline-offset-2 transition-colors hover:text-white hover:underline"
      >
        Muhammed TP
      </a>{" "}
      ·{" "}
      <a
        href="https://www.linkedin.com/in/muhammed-tp/"
        target="_blank"
        rel="noopener noreferrer"
        aria-label="Muhammed TP on LinkedIn"
        className="inline-flex items-center gap-1 align-middle font-semibold text-white/60 underline-offset-2 transition-colors hover:text-white hover:underline"
      >
        <LinkedinIcon className="h-3 w-3" />
        LinkedIn
      </a>
    </p>
  );
}

function SidebarBody({
  collapsed,
  mobile = false,
}: {
  collapsed: boolean;
  mobile?: boolean;
}) {
  const pathname = usePathname();
  const dispatch = useAppDispatch();
  const user = useAppSelector((state) => state.session.user);
  const compact = collapsed && !mobile;

  return (
    <div className="relative flex h-full min-h-0 flex-col">
      {/* Brand */}
      <div className={cx("flex h-[76px] shrink-0 items-center", compact ? "justify-center px-3" : "justify-between px-5")}>
        <Link
          href="/dashboard"
          onClick={() => mobile && dispatch(closeMobileNav())}
          className="flex items-center rounded-xl outline-none focus-visible:ring-2 focus-visible:ring-white/60"
          aria-label="Orbit CRM dashboard"
        >
          <Logo compact={compact} dark />
        </Link>
        {mobile ? (
          <button
            type="button"
            onClick={() => dispatch(closeMobileNav())}
            aria-label="Close navigation"
            className="grid h-9 w-9 place-items-center rounded-full border border-white/10 bg-white/5 text-white/70 transition-colors hover:bg-white/10 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>
        ) : null}
      </div>

      {/* Collapse toggle (desktop) */}
      {!mobile ? (
        <button
          type="button"
          onClick={() => dispatch(toggleSidebar())}
          aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          aria-expanded={!collapsed}
          title={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          className="absolute -right-3 top-[62px] z-20 grid h-7 w-7 place-items-center rounded-full border border-white/10 bg-ink-2 text-white/65 shadow-[0_8px_18px_-6px_rgba(0,0,0,0.6)] transition-all hover:scale-105 hover:text-white"
        >
          {collapsed ? <PanelLeftOpen className="h-3.5 w-3.5" /> : <PanelLeftClose className="h-3.5 w-3.5" />}
        </button>
      ) : null}

      {/* Navigation */}
      <nav className={cx("scrollbar-dark min-h-0 flex-1 overflow-y-auto py-4", compact ? "px-3" : "px-3.5")} aria-label="Main navigation">
        {!compact ? (
          <p className="mb-2.5 px-3 text-[10px] font-bold uppercase tracking-[0.2em] text-white/30">Workspace</p>
        ) : null}
        <ul className="space-y-1.5">
          {NAV_ITEMS.map((item) => {
            const active = isActive(pathname, item.href);
            const Icon = item.icon;
            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={() => mobile && dispatch(closeMobileNav())}
                  aria-current={active ? "page" : undefined}
                  aria-label={item.label}
                  title={compact ? item.label : undefined}
                  className={cx(
                    "group relative flex h-11 items-center rounded-[14px] text-[13.5px] font-semibold transition-all duration-200 outline-none focus-visible:ring-2 focus-visible:ring-white/60",
                    compact ? "justify-center px-0" : "gap-3 px-3",
                    active
                      ? "bg-lilac text-ink shadow-[0_14px_28px_-16px_rgba(0,0,0,0.8)]"
                      : "text-white/60 hover:bg-white/[0.06] hover:text-white",
                  )}
                >
                  <span
                    className={cx(
                      "grid h-7 w-7 shrink-0 place-items-center rounded-[9px] transition-colors",
                      active ? "bg-white text-primary shadow-sm" : "text-white/50 group-hover:text-white",
                    )}
                  >
                    <Icon className="h-[17px] w-[17px]" strokeWidth={active ? 2.3 : 2} />
                  </span>
                  {!compact ? <span className="truncate">{item.label}</span> : null}
                  {!compact && active ? <span className="ml-auto h-1.5 w-1.5 rounded-full bg-coral" /> : null}
                  {compact && active ? (
                    <span className="absolute right-2 top-1/2 h-1.5 w-1.5 -translate-y-1/2 rounded-full bg-coral" />
                  ) : null}
                </Link>
              </li>
            );
          })}
        </ul>

        {!compact ? (
          <div className="mt-7 rounded-2xl border border-white/[0.08] bg-white/[0.045] p-3.5">
            <div className="flex items-center gap-2 text-[11px] font-bold uppercase tracking-[0.16em] text-white/45">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-mint" />
              Demo workspace
            </div>
            <p className="mt-2 text-[11.5px] leading-relaxed text-white/40">
              Data is seeded in memory and resets on a serverless cold start.
            </p>
          </div>
        ) : null}
      </nav>

      {/* User card + credit */}
      <div className={cx("shrink-0 pb-4 pt-2", compact ? "px-3" : "px-3.5")}>
        <div
          className={cx(
            "border border-white/10 bg-white/[0.055]",
            compact ? "flex justify-center rounded-2xl px-1 py-3" : "flex items-center gap-3 rounded-2xl p-3",
          )}
          title={compact && user ? `${user.name} · ${user.role}` : undefined}
        >
          <Avatar name={user?.name ?? "Orbit User"} size={compact ? "sm" : "md"} ring />
          {!compact ? (
            <div className="min-w-0 flex-1">
              <p className="truncate text-[13px] font-semibold text-white">{user?.name ?? "Loading account…"}</p>
              <p className="truncate text-[11px] text-white/45">{user?.role ?? "Orbit CRM"}</p>
            </div>
          ) : null}
          {!compact && user ? (
            <span className="rounded-full bg-primary/25 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-[#C9C2FF]">
              {user.role === "Admin" ? "Admin" : "Sales"}
            </span>
          ) : null}
        </div>
        <Credit collapsed={compact} />
      </div>
    </div>
  );
}

export function Sidebar() {
  const dispatch = useAppDispatch();
  const collapsed = useAppSelector((state) => state.ui.sidebarCollapsed);
  const mobileOpen = useAppSelector((state) => state.ui.mobileNavOpen);

  return (
    <>
      {/* Desktop */}
      <aside
        className={cx(
          "fixed inset-y-0 left-0 z-50 hidden flex-col bg-ink text-white transition-[width] duration-300 ease-out lg:flex",
          collapsed ? "w-[84px]" : "w-[264px]",
        )}
        aria-label="Sidebar"
      >
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full bg-primary/40 blur-[90px]" />
          <div className="absolute -bottom-24 -right-16 h-56 w-56 rounded-full bg-coral/20 blur-[90px]" />
          <div className="absolute inset-x-0 top-0 h-40 bg-dots-light opacity-40" />
        </div>
        <div className="relative flex h-full min-h-0 flex-col">
          <SidebarBody collapsed={collapsed} />
        </div>
      </aside>

      {/* Mobile drawer */}
      <AnimatePresence>
        {mobileOpen ? (
          <div className="fixed inset-0 z-[70] lg:hidden" role="dialog" aria-modal="true" aria-label="Navigation menu">
            <motion.div
              className="absolute inset-0 bg-ink/55 backdrop-blur-sm"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              onClick={() => dispatch(closeMobileNav())}
            />
            <motion.aside
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ type: "spring", stiffness: 340, damping: 36 }}
              className="absolute inset-y-0 left-0 w-[282px] max-w-[86vw] overflow-hidden bg-ink text-white shadow-lift"
            >
              <div className="pointer-events-none absolute inset-0">
                <div className="absolute -left-20 -top-24 h-64 w-64 rounded-full bg-primary/40 blur-[90px]" />
                <div className="absolute -bottom-24 -right-16 h-56 w-56 rounded-full bg-coral/20 blur-[90px]" />
              </div>
              <div className="relative h-full">
                <SidebarBody collapsed={false} mobile />
              </div>
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
