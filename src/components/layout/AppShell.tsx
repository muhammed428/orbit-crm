"use client";

import { useEffect, type ReactNode } from "react";
import { usePathname } from "next/navigation";
import { motion } from "motion/react";
import { cx } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchStats } from "@/store/slices/statsSlice";
import { CommandPalette } from "./CommandPalette";
import { Sidebar } from "./Sidebar";
import { Topbar } from "./Topbar";

export function AppShell({ children }: { children: ReactNode }) {
  const dispatch = useAppDispatch();
  const pathname = usePathname();
  const collapsed = useAppSelector((state) => state.ui.sidebarCollapsed);
  const statsStatus = useAppSelector((state) => state.stats.status);

  // Bootstrap dashboard metrics once per session so the bell badge is always live.
  useEffect(() => {
    if (statsStatus === "idle") void dispatch(fetchStats());
  }, [dispatch, statsStatus]);

  return (
    <div className="min-h-screen bg-paper">
      <Sidebar />
      <div
        className={cx(
          "flex min-h-screen min-w-0 flex-col transition-[padding] duration-300 ease-out",
          collapsed ? "lg:pl-[84px]" : "lg:pl-[264px]",
        )}
      >
        <Topbar />
        <main className="mx-auto w-full max-w-[1600px] min-w-0 flex-1 px-4 pb-16 pt-5 sm:px-6 sm:pt-6 lg:px-8 lg:pb-20 lg:pt-7">
          <motion.div
            key={pathname}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
          >
            {children}
          </motion.div>
        </main>
      </div>
      <CommandPalette />
    </div>
  );
}
