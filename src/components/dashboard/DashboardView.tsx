"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, type Variants } from "motion/react";
import {
  AlertCircle,
  ArrowUpRight,
  BarChart3,
  Briefcase,
  CalendarCheck2,
  Check,
  Plus,
  RefreshCw,
  TrendingDown,
  TrendingUp,
  Trophy,
  UserPlus,
  Wallet,
} from "lucide-react";
import { activityVisual } from "@/components/activity/activityMeta";
import { RevenueAreaChart, LeadsSourceDonut, StageBarChart } from "@/components/dashboard/Charts";
import { LeadDialog } from "@/components/leads/LeadDialog";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { Card } from "@/components/ui/Card";
import { Button } from "@/components/ui/Button";
import { EmptyState } from "@/components/ui/EmptyState";
import { CardSkeleton, Skeleton } from "@/components/ui/Skeleton";
import { TaskTypeTile } from "@/components/ui/Badges";
import { taskBucket } from "@/lib/dates";
import { cx, formatCompactINR, formatRelative, formatTime } from "@/lib/format";
import { errorMessage } from "@/lib/http";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { fetchContacts } from "@/store/slices/contactsSlice";
import { fetchStats } from "@/store/slices/statsSlice";
import { fetchTasks, toggleTask } from "@/store/slices/tasksSlice";
import { addToast } from "@/store/slices/uiSlice";
import type { Task } from "@/lib/types";

const container: Variants = {
  hidden: {},
  show: { transition: { staggerChildren: 0.055 } },
};

const item: Variants = {
  hidden: { opacity: 0, y: 12 },
  show: { opacity: 1, y: 0, transition: { duration: 0.38, ease: [0.22, 1, 0.36, 1] } },
};

function DeltaBadge({ value }: { value: number | null }) {
  if (value === null) {
    return <span className="inline-flex items-center rounded-full bg-white/10 px-2 py-0.5 text-[11px] font-bold text-white/80">New</span>;
  }
  const positive = value >= 0;
  return (
    <span
      className={cx(
        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[11px] font-bold tabular",
        positive ? "bg-[#10B981]/20 text-[#6EE7B7]" : "bg-[#FF6B4A]/20 text-[#FFB39F]",
      )}
    >
      {positive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
      {positive ? "+" : ""}
      {value.toFixed(1)}%
    </span>
  );
}

export function DashboardView() {
  const dispatch = useAppDispatch();
  const router = useRouter();
  const user = useAppSelector((state) => state.session.user);
  const stats = useAppSelector((state) => state.stats.data);
  const statsStatus = useAppSelector((state) => state.stats.status);
  const statsError = useAppSelector((state) => state.stats.error);
  const tasks = useAppSelector((state) => state.tasks.items);
  const tasksStatus = useAppSelector((state) => state.tasks.status);
  const contacts = useAppSelector((state) => state.contacts.items);
  const [leadOpen, setLeadOpen] = useState(false);

  useEffect(() => {
    void dispatch(fetchTasks({ filter: "today" }));
    void dispatch(fetchContacts({ q: "", tag: "" }));
  }, [dispatch]);

  const contactNames = useMemo(() => {
    const map = new Map<string, string>();
    for (const contact of contacts) map.set(contact.id, contact.name);
    return map;
  }, [contacts]);

  const pendingToday = useMemo(
    () => tasks.filter((task) => !task.completed && taskBucket(task) === "today"),
    [tasks],
  );
  const upcomingPreview = useMemo(
    () =>
      tasks
        .filter((task) => !task.completed && taskBucket(task) === "upcoming")
        .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime())
        .slice(0, 3),
    [tasks],
  );

  const now = new Date();
  const greeting =
    now.getHours() < 12 ? "Good morning" : now.getHours() < 17 ? "Good afternoon" : "Good evening";
  const firstName = user?.name.split(" ")[0] ?? "there";
  const dateLabel = now.toLocaleDateString("en-IN", { weekday: "long", day: "numeric", month: "long" });

  const handleComplete = async (task: Task) => {
    try {
      await dispatch(toggleTask({ id: task.id, completed: true })).unwrap();
      dispatch(addToast({ message: "Follow-up completed", description: task.title, tone: "success" }));
      void dispatch(fetchStats());
      void dispatch(fetchTasks({ filter: "today" }));
    } catch (error) {
      dispatch(
        addToast({
          message: "Couldn't complete the follow-up",
          description: errorMessage(error),
          tone: "error",
        }),
      );
    }
  };

  const revenueDelta = stats?.kpis.revenueWon.deltaPct ?? null;
  const leadsDelta = stats?.kpis.newLeads.deltaPct ?? null;
  const openStageSummary = stats
    ? stats.dealsByStage
        .filter((entry) => entry.stage !== "Won" && entry.stage !== "Lost" && entry.count > 0)
        .slice(0, 2)
        .map((entry) => `${entry.count} ${entry.stage.toLowerCase()}`)
        .join(" · ")
    : "";

  return (
    <div className="space-y-5 sm:space-y-6">
      {/* Greeting */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">Overview</p>
          <h2
            className="mt-1.5 font-display text-[27px] font-extrabold leading-[1.08] tracking-[-0.04em] text-ink sm:text-[34px]"
            suppressHydrationWarning
          >
            {greeting}, {firstName}
            <span className="text-coral">.</span>
          </h2>
          <p className="mt-2 text-[13px] text-muted sm:text-[13.5px]" suppressHydrationWarning>
            {dateLabel} · Here’s what’s moving in your pipeline today.
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={() => router.push("/reports")} className="h-11 flex-1 sm:flex-none">
            <BarChart3 className="h-4 w-4" />
            View reports
          </Button>
          <Button onClick={() => setLeadOpen(true)} className="h-11 flex-1 sm:flex-none">
            <Plus className="h-4 w-4" />
            Add lead
          </Button>
        </div>
      </div>

      {!stats && statsStatus === "failed" ? (
        <Card className="flex flex-col items-center justify-center px-6 py-16 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-rose/10 text-rose">
            <AlertCircle className="h-5 w-5" />
          </span>
          <h3 className="mt-4 font-display text-lg font-bold tracking-[-0.02em] text-ink">We couldn’t load your metrics</h3>
          <p className="mt-1.5 max-w-sm text-[13px] text-muted">{statsError ?? "Something went wrong."}</p>
          <Button variant="secondary" className="mt-5" onClick={() => void dispatch(fetchStats())}>
            <RefreshCw className="h-4 w-4" />
            Try again
          </Button>
        </Card>
      ) : null}

      {!stats && statsStatus !== "failed" ? (
        <>
          <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5">
            <CardSkeleton className="col-span-2 min-h-[164px] md:col-span-1" />
            <CardSkeleton className="min-h-[164px]" />
            <CardSkeleton className="min-h-[164px]" />
            <CardSkeleton className="min-h-[164px]" />
            <CardSkeleton className="col-span-2 min-h-[164px] md:col-span-2 xl:col-span-1" />
          </div>
          <div className="grid grid-cols-12 gap-4 sm:gap-5">
            <Card className="col-span-12 p-6 xl:col-span-8">
              <Skeleton className="h-5 w-44" />
              <Skeleton className="mt-2 h-3.5 w-72 max-w-full" />
              <Skeleton className="mt-5 h-8 w-32" />
              <Skeleton className="mt-5 h-[248px] w-full rounded-2xl" />
            </Card>
            <Card className="col-span-12 p-6 xl:col-span-4">
              <Skeleton className="h-5 w-36" />
              <Skeleton className="mt-2 h-3.5 w-44" />
              <Skeleton className="mx-auto mt-6 h-[186px] w-[186px] rounded-full" />
              <div className="mt-6 grid grid-cols-2 gap-3">
                {Array.from({ length: 6 }).map((_, index) => (
                  <Skeleton key={index} className="h-4 w-full" />
                ))}
              </div>
            </Card>
          </div>
        </>
      ) : null}

      {stats ? (
        <>
          {/* KPI cards */}
          <motion.div
            variants={container}
            initial="hidden"
            animate="show"
            className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-5"
          >
            {/* Revenue won — hero card */}
            <motion.div variants={item} className="col-span-2 md:col-span-1">
              <div
                className="relative flex h-full min-h-[168px] flex-col overflow-hidden rounded-3xl p-4 text-white shadow-lift sm:p-5"
                style={{ background: "linear-gradient(135deg, #1D1A3A 0%, #292266 55%, #4338CA 118%)" }}
              >
                <div className="pointer-events-none absolute inset-0 bg-dots-light opacity-30" />
                <div className="pointer-events-none absolute -right-10 -top-12 h-36 w-36 rounded-full bg-coral/35 blur-3xl" />
                <div className="relative flex items-start justify-between gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-white/12 text-white backdrop-blur">
                    <Wallet className="h-[18px] w-[18px]" />
                  </span>
                  <DeltaBadge value={revenueDelta} />
                </div>
                <div className="relative mt-auto pt-5">
                  <p className="text-[11.5px] font-semibold uppercase tracking-[0.12em] text-white/55">Revenue won</p>
                  <AnimatedCounter
                    value={stats.kpis.revenueWon.value}
                    format={formatCompactINR}
                    className="mt-1 block font-display text-[30px] font-extrabold leading-none tracking-[-0.045em] text-white sm:text-[32px]"
                  />
                  <p className="mt-2 text-[11.5px] text-white/55">
                    vs {formatCompactINR(stats.kpis.revenueWon.previous)} last month
                  </p>
                </div>
              </div>
            </motion.div>

            {/* Pipeline value */}
            <motion.div variants={item}>
              <Card className="flex h-full min-h-[168px] flex-col p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft sm:p-5">
                <div className="flex items-start justify-between gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-lilac text-primary-deep">
                    <Briefcase className="h-[18px] w-[18px]" />
                  </span>
                  <span className="rounded-full bg-paper px-2 py-0.5 text-[10.5px] font-semibold text-muted">Open</span>
                </div>
                <div className="mt-auto pt-5">
                  <p className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">Pipeline value</p>
                  <AnimatedCounter
                    value={stats.kpis.pipelineValue}
                    format={formatCompactINR}
                    className="mt-1 block font-display text-[25px] font-extrabold leading-none tracking-[-0.04em] text-ink sm:text-[28px]"
                  />
                  <p className="mt-2 truncate text-[11.5px] text-muted">{openStageSummary || "No open stages"}</p>
                </div>
              </Card>
            </motion.div>

            {/* Open deals */}
            <motion.div variants={item}>
              <Card className="flex h-full min-h-[168px] flex-col p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft sm:p-5">
                <div className="flex items-start justify-between gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#ECF5FF] text-[#1668C7]">
                    <Briefcase className="h-[18px] w-[18px]" />
                  </span>
                  <span className="rounded-full bg-[#ECF5FF] px-2 py-0.5 text-[10.5px] font-semibold text-[#1668C7]">
                    Active
                  </span>
                </div>
                <div className="mt-auto pt-5">
                  <p className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">Open deals</p>
                  <AnimatedCounter
                    value={stats.kpis.openDeals}
                    format={(value) => String(Math.round(value))}
                    className="mt-1 block font-display text-[25px] font-extrabold leading-none tracking-[-0.04em] text-ink sm:text-[28px]"
                  />
                  <p className="mt-2 text-[11.5px] text-muted">Being worked across the board</p>
                </div>
              </Card>
            </motion.div>

            {/* Win rate */}
            <motion.div variants={item}>
              <Card className="flex h-full min-h-[168px] flex-col p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft sm:p-5">
                <div className="flex items-start justify-between gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#E7F8F1] text-[#047857]">
                    <Trophy className="h-[18px] w-[18px]" />
                  </span>
                  <span className="rounded-full bg-[#E7F8F1] px-2 py-0.5 text-[10.5px] font-semibold text-[#047857]">
                    Closed
                  </span>
                </div>
                <div className="mt-auto pt-5">
                  <p className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">Win rate</p>
                  <AnimatedCounter
                    value={stats.kpis.winRate.value}
                    format={(value) => `${Math.round(value)}%`}
                    className="mt-1 block font-display text-[25px] font-extrabold leading-none tracking-[-0.04em] text-ink sm:text-[28px]"
                  />
                  <p className="mt-2 text-[11.5px] text-muted">
                    {stats.kpis.winRate.won} won · {stats.kpis.winRate.lost} lost
                  </p>
                </div>
              </Card>
            </motion.div>

            {/* New leads */}
            <motion.div variants={item} className="col-span-2 md:col-span-2 xl:col-span-1">
              <Card className="flex h-full min-h-[168px] flex-col p-4 transition-all duration-200 hover:-translate-y-0.5 hover:shadow-soft sm:p-5">
                <div className="flex items-start justify-between gap-2">
                  <span className="grid h-9 w-9 place-items-center rounded-xl bg-[#FFF0EA] text-[#C2410C]">
                    <UserPlus className="h-[18px] w-[18px]" />
                  </span>
                  {leadsDelta === null ? (
                    <span className="rounded-full bg-[#E7F8F1] px-2 py-0.5 text-[10.5px] font-bold text-[#047857]">New</span>
                  ) : (
                    <span
                      className={cx(
                        "inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10.5px] font-bold tabular",
                        leadsDelta >= 0 ? "bg-[#E7F8F1] text-[#047857]" : "bg-rose/10 text-rose",
                      )}
                    >
                      {leadsDelta >= 0 ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                      {leadsDelta >= 0 ? "+" : ""}
                      {leadsDelta.toFixed(0)}%
                    </span>
                  )}
                </div>
                <div className="mt-auto pt-5">
                  <p className="text-[11.5px] font-semibold uppercase tracking-[0.1em] text-muted">New leads</p>
                  <AnimatedCounter
                    value={stats.kpis.newLeads.value}
                    format={(value) => String(Math.round(value))}
                    className="mt-1 block font-display text-[25px] font-extrabold leading-none tracking-[-0.04em] text-ink sm:text-[28px]"
                  />
                  <p className="mt-2 text-[11.5px] text-muted">
                    This month · {stats.kpis.newLeads.previous} last month
                  </p>
                </div>
              </Card>
            </motion.div>
          </motion.div>

          {/* Charts row */}
          <div className="grid grid-cols-12 gap-4 sm:gap-5">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.12, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="col-span-12 xl:col-span-8"
            >
              <RevenueAreaChart data={stats.monthly} />
            </motion.div>
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.18, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="col-span-12 xl:col-span-4"
            >
              <LeadsSourceDonut data={stats.leadsBySource} />
            </motion.div>
          </div>

          {/* Follow-ups, stage bar, activity */}
          <div className="grid grid-cols-12 gap-4 sm:gap-5">
            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.22, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="col-span-12 lg:col-span-6 xl:col-span-4"
            >
              <Card className="flex h-full flex-col p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-[17px] font-extrabold tracking-[-0.03em] text-ink">Today’s follow-ups</h3>
                    <p className="mt-1 text-[12.5px] text-muted">
                      {pendingToday.length > 0 ? `${pendingToday.length} touchpoints due today` : "Your day at a glance"}
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-lilac px-2.5 py-1 text-[11px] font-semibold text-primary-deep">
                    <CalendarCheck2 className="h-3.5 w-3.5" />
                    Today
                  </span>
                </div>

                <div className="mt-3 flex-1">
                  {tasksStatus === "loading" && tasks.length === 0 ? (
                    <div className="space-y-3 py-2">
                      {[0, 1, 2, 3].map((row) => (
                        <div key={row} className="flex items-center gap-3">
                          <Skeleton className="h-5 w-5 rounded-full" />
                          <Skeleton className="h-9 w-9 rounded-xl" />
                          <div className="flex-1 space-y-2">
                            <Skeleton className="h-3 w-4/5" />
                            <Skeleton className="h-2.5 w-2/5" />
                          </div>
                        </div>
                      ))}
                    </div>
                  ) : pendingToday.length === 0 ? (
                    <EmptyState
                      tone="compact"
                      icon={CalendarCheck2}
                      title="You’re clear for today"
                      description={
                        upcomingPreview.length > 0
                          ? `Next up: ${upcomingPreview[0].title} · ${formatRelative(upcomingPreview[0].dueDate)}.`
                          : "No follow-ups due today. Schedule your next touchpoint so nothing slips."
                      }
                      action={
                        <Link
                          href="/tasks"
                          className="inline-flex h-9 items-center gap-1.5 rounded-xl bg-lilac px-3.5 text-[12.5px] font-semibold text-primary-deep transition-colors hover:bg-lilac-2"
                        >
                          Plan follow-ups
                          <ArrowUpRight className="h-3.5 w-3.5" />
                        </Link>
                      }
                    />
                  ) : (
                    <ul className="-mx-1 divide-y divide-line/80">
                      {pendingToday.slice(0, 5).map((task) => (
                        <li key={task.id} className="group flex items-start gap-2.5 px-1 py-3">
                          <button
                            type="button"
                            onClick={() => void handleComplete(task)}
                            aria-label={`Mark follow-up "${task.title}" as complete`}
                            title="Mark complete"
                            className="mt-1 grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 border-line-strong text-transparent transition-all hover:scale-110 hover:border-mint hover:bg-mint hover:text-white focus-visible:border-mint"
                          >
                            <Check className="h-3 w-3" strokeWidth={3} />
                          </button>
                          <TaskTypeTile type={task.type} className="h-9 w-9 rounded-[11px]" />
                          <div className="min-w-0 flex-1">
                            <p className="line-clamp-2 text-[12.5px] font-semibold leading-snug text-ink">{task.title}</p>
                            <p className="mt-1 truncate text-[11.5px] text-muted">
                              {task.relatedContactId ? contactNames.get(task.relatedContactId) ?? "Linked contact" : "General follow-up"}
                              {" · "}
                              <span className="font-medium text-ink-soft">{formatTime(task.dueDate)}</span>
                            </p>
                          </div>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>

                <div className="mt-4 flex items-center justify-between gap-2 border-t border-line pt-3.5 text-[11.5px]">
                  <span className={stats.tasks.overdue > 0 ? "font-semibold text-rose" : "text-muted"}>
                    {stats.tasks.overdue} overdue · {stats.tasks.upcoming} upcoming
                  </span>
                  <Link
                    href="/tasks"
                    className="inline-flex items-center gap-1 font-semibold text-primary transition-colors hover:text-primary-deep"
                  >
                    View all tasks
                    <ArrowUpRight className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </Card>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.26, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="col-span-12 lg:col-span-6 xl:col-span-4"
            >
              <StageBarChart data={stats.dealsByStage} />
            </motion.div>

            <motion.div
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: 0.3, duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
              className="col-span-12 xl:col-span-4"
            >
              <Card className="flex h-full flex-col p-5 sm:p-6">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h3 className="font-display text-[17px] font-extrabold tracking-[-0.03em] text-ink">Recent activity</h3>
                    <p className="mt-1 text-[12.5px] text-muted">What your team has been up to.</p>
                  </div>
                  <span className="mt-1 inline-flex items-center gap-1.5 rounded-full bg-[#E7F8F1] px-2.5 py-1 text-[10.5px] font-bold uppercase tracking-wide text-[#047857]">
                    <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-mint" />
                    Live
                  </span>
                </div>

                <ul className="mt-4 flex-1 space-y-0.5">
                  {stats.recentActivity.slice(0, 6).map((activity) => {
                    const meta = activityVisual(activity.type);
                    const Icon = meta.icon;
                    return (
                      <li key={activity.id} className="flex items-start gap-3 rounded-xl px-1 py-2.5 transition-colors hover:bg-paper/70">
                        <span className={cx("mt-0.5 grid h-8 w-8 shrink-0 place-items-center rounded-[10px]", meta.tile)}>
                          <Icon className="h-3.5 w-3.5" />
                        </span>
                        <div className="min-w-0 flex-1">
                          <p className="line-clamp-2 text-[12.5px] font-medium leading-snug text-ink">{activity.message}</p>
                          <p className="mt-0.5 text-[11px] text-muted">
                            {activity.actorName.split(" ")[0]} · {formatRelative(activity.createdAt)}
                          </p>
                        </div>
                      </li>
                    );
                  })}
                  {stats.recentActivity.length === 0 ? (
                    <li className="py-8 text-center text-[12.5px] text-muted">Activity will appear here as your team works.</li>
                  ) : null}
                </ul>

                <div className="mt-4 border-t border-line pt-3.5 text-[11.5px] text-muted">
                  {stats.funnel.leads} leads captured · {stats.funnel.converted} converted to deals
                </div>
              </Card>
            </motion.div>
          </div>
        </>
      ) : null}

      <LeadDialog
        open={leadOpen}
        onClose={() => setLeadOpen(false)}
        onSaved={() => {
          void dispatch(fetchStats());
        }}
      />
    </div>
  );
}
