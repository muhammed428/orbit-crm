"use client";

import { useEffect } from "react";
import { Card } from "@/components/ui/Card";
import { AnimatedCounter } from "@/components/ui/AnimatedCounter";
import { RevenueAreaChart, LeadsSourceDonut, StageBarChart } from "@/components/dashboard/Charts";
import { fetchStats } from "@/store/slices/statsSlice";
import { formatCompactINR, formatINR } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { Stats } from "@/lib/types";

export function ReportsView() {
  const dispatch = useAppDispatch();
  const stats = useAppSelector((state) => state.stats.data);

  useEffect(() => {
    void dispatch(fetchStats());
  }, [dispatch]);

  if (!stats) {
    return (
      <div className="space-y-5">
        <div className="h-8 w-56 animate-pulse rounded-xl bg-ink/5" />
        <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <div key={index} className="h-24 animate-pulse rounded-3xl bg-ink/5" />
          ))}
        </div>
        <div className="h-[420px] animate-pulse rounded-3xl bg-ink/5" />
      </div>
    );
  }

  return (
    <div className="space-y-5">
      {/* Header */}
      <div>
        <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">Analytics</p>
        <h2 className="mt-1.5 font-display text-[27px] font-extrabold tracking-[-0.04em] text-ink">Reports</h2>
        <p className="mt-2 text-[13px] text-muted">Revenue, pipeline and conversion performance.</p>
      </div>

      {/* KPI cards */}
      <div className="grid grid-cols-2 gap-3 md:grid-cols-3 xl:grid-cols-6">
        <Card className="flex min-h-[150px] flex-col justify-between p-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Revenue won</p>
            <AnimatedCounter
              value={stats.kpis.revenueWon.value}
              format={formatINR}
              className="mt-2 block font-display text-[26px] font-extrabold tracking-[-0.04em] text-ink"
            />
            <p className="mt-1 text-[11px] text-muted">vs {formatCompactINR(stats.kpis.revenueWon.previous)} last month</p>
          </div>
        </Card>
        <Card className="flex min-h-[150px] flex-col justify-between p-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Pipeline value</p>
            <AnimatedCounter
              value={stats.kpis.pipelineValue}
              format={formatCompactINR}
              className="mt-2 block font-display text-[26px] font-extrabold tracking-[-0.04em] text-ink"
            />
            <p className="mt-1 text-[11px] text-muted">Open deals</p>
          </div>
        </Card>
        <Card className="flex min-h-[150px] flex-col justify-between p-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Open deals</p>
            <AnimatedCounter
              value={stats.kpis.openDeals}
              format={(value) => String(Math.round(value))}
              className="mt-2 block font-display text-[26px] font-extrabold tracking-[-0.04em] text-ink"
            />
            <p className="mt-1 text-[11px] text-muted">In active stages</p>
          </div>
        </Card>
        <Card className="flex min-h-[150px] flex-col justify-between p-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Win rate</p>
            <AnimatedCounter
              value={stats.kpis.winRate.value}
              format={(value) => `${Math.round(value)}%`}
              className="mt-2 block font-display text-[26px] font-extrabold tracking-[-0.04em] text-ink"
            />
            <p className="mt-1 text-[11px] text-muted">
              {stats.kpis.winRate.won} won · {stats.kpis.winRate.lost} lost
            </p>
          </div>
        </Card>
        <Card className="flex min-h-[150px] flex-col justify-between p-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">New leads</p>
            <AnimatedCounter
              value={stats.kpis.newLeads.value}
              format={(value) => String(Math.round(value))}
              className="mt-2 block font-display text-[26px] font-extrabold tracking-[-0.04em] text-ink"
            />
            <p className="mt-1 text-[11px] text-muted">vs {formatCompactINR(stats.kpis.newLeads.previous)} last month</p>
          </div>
        </Card>
        <Card className="flex min-h-[150px] flex-col justify-between p-4">
          <div>
            <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Avg won deal</p>
            <AnimatedCounter
              value={stats.kpis.avgWonDeal}
              format={formatCompactINR}
              className="mt-2 block font-display text-[26px] font-extrabold tracking-[-0.04em] text-ink"
            />
            <p className="mt-1 text-[11px] text-muted">Across won deals</p>
          </div>
        </Card>
      </div>

      {/* Charts row */}
      <div className="grid grid-cols-12 gap-4 sm:gap-5">
        <div className="col-span-12 xl:col-span-8">
          <RevenueAreaChart data={stats.monthly} />
        </div>
        <div className="col-span-12 xl:col-span-4">
          <LeadsSourceDonut data={stats.leadsBySource} />
        </div>
      </div>

      <div className="grid grid-cols-12 gap-4 sm:gap-5">
        <div className="col-span-12 xl:col-span-7">
          <StageBarChart data={stats.dealsByStage} />
        </div>
        <div className="col-span-12 xl:col-span-5">
          <Card className="flex h-full flex-col p-5 sm:p-6">
            <h3 className="font-display text-[17px] font-extrabold tracking-[-0.03em] text-ink">Conversion funnel</h3>
            <p className="mt-1 text-[12.5px] text-muted">Leads captured through closed-won deals.</p>
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              <div className="rounded-2xl border border-line bg-paper p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Leads</p>
                <p className="mt-1 font-display text-[24px] font-extrabold text-ink">{stats.funnel.leads}</p>
              </div>
              <div className="rounded-2xl border border-line bg-paper p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Qualified</p>
                <p className="mt-1 font-display text-[24px] font-extrabold text-ink">{stats.funnel.qualified}</p>
              </div>
              <div className="rounded-2xl border border-line bg-paper p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Converted</p>
                <p className="mt-1 font-display text-[24px] font-extrabold text-ink">{stats.funnel.converted}</p>
              </div>
              <div className="rounded-2xl border border-line bg-paper p-4">
                <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Won</p>
                <p className="mt-1 font-display text-[24px] font-extrabold text-ink">{stats.funnel.won}</p>
              </div>
            </div>
          </Card>
        </div>
      </div>

      {/* Source performance */}
      <Card>
        <div className="border-b border-line px-5 py-4">
          <h3 className="font-display text-[16px] font-bold tracking-[-0.02em] text-ink">Source performance</h3>
          <p className="mt-0.5 text-[12px] text-muted">How each acquisition channel contributes.</p>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-[13px]">
            <thead>
              <tr className="border-b border-line text-[11px] font-bold uppercase tracking-[0.1em] text-muted">
                <th className="px-5 py-3">Source</th>
                <th className="px-5 py-3">Leads</th>
                <th className="px-5 py-3">Qualified</th>
                <th className="px-5 py-3">Converted</th>
                <th className="px-5 py-3">Won</th>
                <th className="px-5 py-3">Won value</th>
              </tr>
            </thead>
            <tbody>
              {stats.sourcePerformance.map((row) => (
                <tr key={row.source} className="border-b border-line/70">
                  <td className="px-5 py-3 font-semibold text-ink">{row.source}</td>
                  <td className="px-5 py-3 text-muted">{row.leads}</td>
                  <td className="px-5 py-3 text-muted">{row.qualified}</td>
                  <td className="px-5 py-3 text-muted">{row.converted}</td>
                  <td className="px-5 py-3 text-muted">{row.won}</td>
                  <td className="px-5 py-3 font-semibold text-ink">{formatCompactINR(row.wonValue)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
