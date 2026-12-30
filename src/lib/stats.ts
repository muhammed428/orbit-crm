import { LEAD_SOURCES, DEAL_STAGES } from "@/lib/types";
import type {
  ActivityWithActor,
  Database,
  Deal,
  Stats,
  Task,
  TaskCounts,
  TaskFilter,
} from "@/lib/types";
import { taskBucket } from "@/lib/dates";

function monthRange(year: number, month: number): [number, number] {
  return [new Date(year, month, 1, 0, 0, 0, 0).getTime(), new Date(year, month + 1, 0, 23, 59, 59, 999).getTime()];
}

function inRange(iso: string | undefined, start: number, end: number): boolean {
  if (!iso) return false;
  const t = new Date(iso).getTime();
  return t >= start && t <= end;
}

function percentDelta(current: number, previous: number): number | null {
  if (previous === 0) return current === 0 ? 0 : null;
  return ((current - previous) / previous) * 100;
}

function dealCloseTime(deal: Deal): string {
  return deal.closedAt ?? deal.expectedCloseDate;
}

export function taskCounts(tasks: Task[], now: Date = new Date()): TaskCounts {
  const counts: TaskCounts = { all: tasks.length, today: 0, overdue: 0, upcoming: 0, completed: 0 };
  for (const task of tasks) {
    const bucket = taskBucket(task, now);
    counts[bucket] += 1;
  }
  return counts;
}

export function filterTasks(tasks: Task[], filter: TaskFilter, now: Date = new Date()): Task[] {
  const sorted = [...tasks].sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  if (filter === "all") return sorted;
  return sorted.filter((task) => taskBucket(task, now) === filter);
}

export function enrichActivities(db: Database, limit?: number): ActivityWithActor[] {
  const sorted = [...db.activities].sort(
    (a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime(),
  );
  const sliced = typeof limit === "number" ? sorted.slice(0, limit) : sorted;
  return sliced.map((activity) => ({
    ...activity,
    actorName: db.users.find((u) => u.id === activity.actorId)?.name ?? "Orbit team",
  }));
}

export function computeStats(db: Database, now: Date = new Date()): Stats {
  const { deals, leads, tasks } = db;

  // ---- Revenue won: this month vs last month ----
  const [curStart, curEnd] = monthRange(now.getFullYear(), now.getMonth());
  const prevDate = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const [prevStart, prevEnd] = monthRange(prevDate.getFullYear(), prevDate.getMonth());

  const wonDeals = deals.filter((d) => d.stage === "Won");
  const lostDeals = deals.filter((d) => d.stage === "Lost");
  const revenueWon = wonDeals
    .filter((d) => inRange(dealCloseTime(d), curStart, curEnd))
    .reduce((sum, d) => sum + d.value, 0);
  const revenuePrev = wonDeals
    .filter((d) => inRange(dealCloseTime(d), prevStart, prevEnd))
    .reduce((sum, d) => sum + d.value, 0);

  const openDeals = deals.filter((d) => d.stage !== "Won" && d.stage !== "Lost");
  const pipelineValue = openDeals.reduce((sum, d) => sum + d.value, 0);

  const closedCount = wonDeals.length + lostDeals.length;
  const winRate = closedCount > 0 ? Math.round((wonDeals.length / closedCount) * 100) : 0;
  const totalWon = wonDeals.reduce((sum, d) => sum + d.value, 0);

  // ---- New leads this month vs last month ----
  const leadsCur = leads.filter((l) => inRange(l.createdAt, curStart, curEnd)).length;
  const leadsPrev = leads.filter((l) => inRange(l.createdAt, prevStart, prevEnd)).length;

  // ---- Leads by source ----
  const leadsBySource = LEAD_SOURCES.map((source) => ({
    source,
    count: leads.filter((l) => l.source === source).length,
  }));

  // ---- Deals by stage ----
  const dealsByStage = DEAL_STAGES.map((stage) => {
    const stageDeals = deals.filter((d) => d.stage === stage);
    return {
      stage,
      count: stageDeals.length,
      value: stageDeals.reduce((sum, d) => sum + d.value, 0),
    };
  });

  // ---- Last 6 months: won revenue + newly created pipeline ----
  const monthly = Array.from({ length: 6 }, (_, index) => {
    const offset = 5 - index;
    const d = new Date(now.getFullYear(), now.getMonth() - offset, 1);
    const [start, end] = monthRange(d.getFullYear(), d.getMonth());
    return {
      month: d.toLocaleDateString("en-IN", { month: "short" }),
      label: d.toLocaleDateString("en-IN", { month: "short", year: "numeric" }),
      won: wonDeals
        .filter((deal) => inRange(dealCloseTime(deal), start, end))
        .reduce((sum, deal) => sum + deal.value, 0),
      pipeline: deals
        .filter((deal) => inRange(deal.createdAt, start, end))
        .reduce((sum, deal) => sum + deal.value, 0),
    };
  });

  // ---- Lead conversion funnel (lead-centric) ----
  const qualifiedLeads = leads.filter((l) => l.status === "Qualified");
  const convertedLeads = leads.filter((l) => Boolean(l.convertedDealId));
  const wonFromLeads = convertedLeads.filter((l) => {
    const deal = deals.find((d) => d.id === l.convertedDealId);
    return deal?.stage === "Won";
  });

  const funnel = {
    leads: leads.length,
    qualified: qualifiedLeads.length,
    converted: convertedLeads.length,
    won: wonFromLeads.length,
  };

  // ---- Source performance (lead source -> converted deals) ----
  const sourcePerformance = LEAD_SOURCES.map((source) => {
    const sourceLeads = leads.filter((l) => l.source === source);
    const sourceConverted = sourceLeads.filter((l) => Boolean(l.convertedDealId));
    const linkedDeals = sourceConverted
      .map((l) => deals.find((d) => d.id === l.convertedDealId))
      .filter((d): d is Deal => Boolean(d));
    const linkedWon = linkedDeals.filter((d) => d.stage === "Won");
    return {
      source,
      leads: sourceLeads.length,
      qualified: sourceLeads.filter((l) => l.status === "Qualified").length,
      converted: sourceConverted.length,
      won: linkedWon.length,
      wonValue: linkedWon.reduce((sum, d) => sum + d.value, 0),
      pipelineValue: linkedDeals
        .filter((d) => d.stage !== "Won" && d.stage !== "Lost")
        .reduce((sum, d) => sum + d.value, 0),
    };
  });

  return {
    kpis: {
      revenueWon: {
        value: revenueWon,
        previous: revenuePrev,
        deltaPct: percentDelta(revenueWon, revenuePrev),
      },
      pipelineValue,
      openDeals: openDeals.length,
      winRate: { value: winRate, won: wonDeals.length, lost: lostDeals.length },
      newLeads: {
        value: leadsCur,
        previous: leadsPrev,
        deltaPct: percentDelta(leadsCur, leadsPrev),
      },
      avgWonDeal: wonDeals.length ? Math.round(totalWon / wonDeals.length) : 0,
    },
    leadsBySource,
    dealsByStage,
    monthly,
    tasks: taskCounts(tasks, now),
    funnel,
    sourcePerformance,
    recentActivity: enrichActivities(db, 8),
  };
}

/** Kept for convenience in route handlers that only need the current task counts. */
export function currentTaskCounts(db: Database, now: Date = new Date()): TaskCounts {
  return taskCounts(db.tasks, now);
}
