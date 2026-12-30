"use client";

import { useState } from "react";
import Link from "next/link";
import { useReducedMotion } from "motion/react";
import { ArrowUpRight, PieChart as PieChartIcon, TrendingUp } from "lucide-react";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Card } from "@/components/ui/Card";
import { SOURCE_META, STAGE_META } from "@/components/ui/Badges";
import { cx, formatCompactINR, formatINR, formatNumber } from "@/lib/format";
import type { DealStage, LeadSource, Stats } from "@/lib/types";

type MonthlyPoint = Stats["monthly"][number];
type SourcePoint = Stats["leadsBySource"][number];
type StagePoint = Stats["dealsByStage"][number];

/* -------------------------------------------------------------------------- */
/*                              Revenue area chart                            */
/* -------------------------------------------------------------------------- */

interface RevenueTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ value?: number | string; payload?: MonthlyPoint }>;
  mode?: "won" | "pipeline";
}

function RevenueTooltip({ active, payload, mode = "won" }: RevenueTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;
  const value = Number(payload[0]?.value ?? 0);
  const color = mode === "won" ? "#5B4BFF" : "#FF6B4A";
  return (
    <div className="rounded-2xl border border-line bg-white px-3.5 py-2.5 shadow-lift">
      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">{point.label}</p>
      <div className="mt-1 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: color }} />
        <span className="font-display text-[15px] font-extrabold tracking-[-0.02em] text-ink">{formatINR(value)}</span>
      </div>
      <p className="mt-0.5 text-[11px] text-muted">{mode === "won" ? "Revenue won" : "New pipeline created"}</p>
    </div>
  );
}

export function RevenueAreaChart({ data }: { data: MonthlyPoint[] }) {
  const [mode, setMode] = useState<"won" | "pipeline">("won");
  const reduceMotion = useReducedMotion();
  const total = data.reduce((sum, point) => sum + point[mode], 0);
  const stroke = mode === "won" ? "#5B4BFF" : "#FF6B4A";

  return (
    <Card className="flex h-full flex-col p-5 sm:p-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h3 className="font-display text-[17px] font-extrabold tracking-[-0.03em] text-ink">Revenue momentum</h3>
            <span className="rounded-full bg-paper px-2 py-0.5 text-[10.5px] font-semibold text-muted">Last 6 months</span>
          </div>
          <p className="mt-1 text-[12.5px] text-muted">Track closed revenue against the new pipeline you are creating.</p>
        </div>
        <div className="inline-flex self-start rounded-xl border border-line bg-paper p-1" role="tablist" aria-label="Revenue chart metric">
          <button
            type="button"
            role="tab"
            aria-selected={mode === "won"}
            onClick={() => setMode("won")}
            className={cx(
              "rounded-[9px] px-3 py-1.5 text-[12px] font-semibold transition-all",
              mode === "won" ? "bg-white text-ink shadow-[0_1px_3px_rgba(20,19,26,0.12)]" : "text-muted hover:text-ink",
            )}
          >
            Won revenue
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === "pipeline"}
            onClick={() => setMode("pipeline")}
            className={cx(
              "rounded-[9px] px-3 py-1.5 text-[12px] font-semibold transition-all",
              mode === "pipeline" ? "bg-white text-ink shadow-[0_1px_3px_rgba(20,19,26,0.12)]" : "text-muted hover:text-ink",
            )}
          >
            New pipeline
          </button>
        </div>
      </div>

      <div className="mt-4 flex flex-wrap items-end gap-x-2 gap-y-1">
        <span className="font-display text-[28px] font-extrabold leading-none tracking-[-0.04em] text-ink">
          {formatCompactINR(total)}
        </span>
        <span className="pb-0.5 text-[12px] text-muted">
          {mode === "won" ? "won across the last 6 months" : "of new pipeline created in 6 months"}
        </span>
      </div>

      <div className="mt-2 h-[248px] w-full sm:h-[268px]">
        <ResponsiveContainer width="100%" height="100%">
          <AreaChart data={data} margin={{ top: 12, right: 6, left: -16, bottom: 0 }}>
            <defs>
              <linearGradient id="orbitWonGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#5B4BFF" stopOpacity={0.28} />
                <stop offset="60%" stopColor="#5B4BFF" stopOpacity={0.08} />
                <stop offset="100%" stopColor="#5B4BFF" stopOpacity={0} />
              </linearGradient>
              <linearGradient id="orbitPipelineGradient" x1="0" y1="0" x2="0" y2="1">
                <stop offset="0%" stopColor="#FF6B4A" stopOpacity={0.26} />
                <stop offset="60%" stopColor="#FF6B4A" stopOpacity={0.07} />
                <stop offset="100%" stopColor="#FF6B4A" stopOpacity={0} />
              </linearGradient>
            </defs>
            <CartesianGrid vertical={false} stroke="rgba(20,19,26,0.07)" strokeDasharray="3 6" />
            <XAxis
              dataKey="month"
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#777281", fontSize: 11.5, fontWeight: 600 }}
              dy={8}
            />
            <YAxis
              axisLine={false}
              tickLine={false}
              tick={{ fill: "#9A95A6", fontSize: 11 }}
              tickFormatter={(value) => formatCompactINR(Number(value))}
              width={58}
            />
            <Tooltip
              content={<RevenueTooltip mode={mode} />}
              cursor={{ stroke: "rgba(20,19,26,0.16)", strokeWidth: 1, strokeDasharray: "4 4" }}
            />
            <Area
              type="monotone"
              dataKey={mode}
              stroke={stroke}
              strokeWidth={2.8}
              fill={mode === "won" ? "url(#orbitWonGradient)" : "url(#orbitPipelineGradient)"}
              dot={false}
              activeDot={{ r: 5, strokeWidth: 3, stroke: "#ffffff", fill: stroke }}
              isAnimationActive={!reduceMotion}
              animationDuration={700}
            />
          </AreaChart>
        </ResponsiveContainer>
      </div>
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/*                             Leads by source donut                          */
/* -------------------------------------------------------------------------- */

interface DonutTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: { source?: LeadSource; count?: number; total?: number } }>;
}

function DonutTooltip({ active, payload }: DonutTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point?.source) return null;
  const count = point.count ?? 0;
  const total = point.total ?? 1;
  return (
    <div className="rounded-2xl border border-line bg-white px-3.5 py-2.5 shadow-lift">
      <p className="text-[11px] font-semibold uppercase tracking-[0.1em] text-muted">Source</p>
      <div className="mt-1 flex items-center gap-2">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: SOURCE_META[point.source].hex }} />
        <span className="text-[13px] font-semibold text-ink">{point.source}</span>
      </div>
      <p className="mt-0.5 text-[11.5px] text-muted">
        {count} {count === 1 ? "lead" : "leads"} · {Math.round((count / total) * 100)}% of total
      </p>
    </div>
  );
}

export function LeadsSourceDonut({ data }: { data: SourcePoint[] }) {
  const reduceMotion = useReducedMotion();
  const total = data.reduce((sum, point) => sum + point.count, 0);
  const chartData = data
    .filter((point) => point.count > 0)
    .map((point) => ({ ...point, total, fill: SOURCE_META[point.source].hex }));

  return (
    <Card className="flex h-full flex-col p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-[17px] font-extrabold tracking-[-0.03em] text-ink">Leads by source</h3>
          <p className="mt-1 text-[12.5px] text-muted">Where your pipeline starts.</p>
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-lilac text-primary-deep">
          <PieChartIcon className="h-[17px] w-[17px]" />
        </span>
      </div>

      {total === 0 || chartData.length === 0 ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-paper text-muted">
            <PieChartIcon className="h-5 w-5" />
          </span>
          <p className="mt-3 text-[13px] font-semibold text-ink">No leads yet</p>
          <p className="mt-1 max-w-[200px] text-[12px] text-muted">Add your first lead to see source attribution here.</p>
        </div>
      ) : (
        <>
          <div className="relative mx-auto mt-3 h-[186px] w-full max-w-[260px]">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Tooltip content={<DonutTooltip />} />
                <Pie
                  data={chartData}
                  dataKey="count"
                  nameKey="source"
                  cx="50%"
                  cy="50%"
                  innerRadius={57}
                  outerRadius={82}
                  paddingAngle={3}
                  cornerRadius={6}
                  stroke="none"
                  isAnimationActive={!reduceMotion}
                  animationDuration={700}
                >
                  {chartData.map((entry) => (
                    <Cell key={entry.source} fill={entry.fill} />
                  ))}
                </Pie>
              </PieChart>
            </ResponsiveContainer>
            <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center">
              <span className="font-display text-[28px] font-extrabold leading-none tracking-[-0.04em] text-ink">
                {formatNumber(total)}
              </span>
              <span className="mt-1 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-muted">Total leads</span>
            </div>
          </div>

          <ul className="mt-4 grid grid-cols-2 gap-x-3 gap-y-2.5">
            {data.map((point) => {
              const pct = total > 0 ? Math.round((point.count / total) * 100) : 0;
              return (
                <li key={point.source} className="flex min-w-0 items-center gap-2">
                  <span className="h-2 w-2 shrink-0 rounded-full" style={{ backgroundColor: SOURCE_META[point.source].hex }} />
                  <span className="min-w-0 flex-1 truncate text-[11.5px] font-medium text-ink-soft">{point.source}</span>
                  <span className="text-[11.5px] font-bold tabular text-ink">{point.count}</span>
                  <span className="w-8 text-right text-[10.5px] tabular text-muted">{pct}%</span>
                </li>
              );
            })}
          </ul>
        </>
      )}
    </Card>
  );
}

/* -------------------------------------------------------------------------- */
/*                             Deals by stage bar                             */
/* -------------------------------------------------------------------------- */

interface StageTooltipProps {
  active?: boolean;
  payload?: ReadonlyArray<{ payload?: StagePoint }>;
}

function StageTooltip({ active, payload }: StageTooltipProps) {
  if (!active || !payload || payload.length === 0) return null;
  const point = payload[0]?.payload;
  if (!point) return null;
  const meta = STAGE_META[point.stage as DealStage];
  return (
    <div className="rounded-2xl border border-line bg-white px-3.5 py-2.5 shadow-lift">
      <div className="flex items-center gap-2">
        <span className="h-2 w-2 rounded-full" style={{ backgroundColor: meta.hex }} />
        <span className="text-[12.5px] font-semibold text-ink">{point.stage}</span>
      </div>
      <p className="mt-1 font-display text-[15px] font-extrabold tracking-[-0.02em] text-ink">{formatINR(point.value)}</p>
      <p className="mt-0.5 text-[11px] text-muted">
        {point.count} {point.count === 1 ? "deal" : "deals"} in this stage
      </p>
    </div>
  );
}

export function StageBarChart({ data }: { data: StagePoint[] }) {
  const reduceMotion = useReducedMotion();
  const openValue = data
    .filter((point) => point.stage !== "Won" && point.stage !== "Lost")
    .reduce((sum, point) => sum + point.value, 0);
  const hasData = data.some((point) => point.value > 0);

  return (
    <Card className="flex h-full flex-col p-5 sm:p-6">
      <div className="flex items-start justify-between gap-3">
        <div>
          <h3 className="font-display text-[17px] font-extrabold tracking-[-0.03em] text-ink">Deals by stage</h3>
          <p className="mt-1 text-[12.5px] text-muted">Value sitting in each pipeline stage.</p>
        </div>
        <span className="grid h-9 w-9 shrink-0 place-items-center rounded-xl bg-[#E7F8F1] text-[#047857]">
          <TrendingUp className="h-[17px] w-[17px]" />
        </span>
      </div>

      {!hasData ? (
        <div className="flex flex-1 flex-col items-center justify-center py-10 text-center">
          <span className="grid h-12 w-12 place-items-center rounded-2xl bg-paper text-muted">
            <TrendingUp className="h-5 w-5" />
          </span>
          <p className="mt-3 text-[13px] font-semibold text-ink">No deal value yet</p>
          <p className="mt-1 max-w-[200px] text-[12px] text-muted">Add a deal to see your stage distribution.</p>
        </div>
      ) : (
        <div className="mt-2 h-[252px] w-full flex-1">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={data} margin={{ top: 16, right: 2, left: -18, bottom: 0 }} barCategoryGap="26%">
              <CartesianGrid vertical={false} stroke="rgba(20,19,26,0.07)" strokeDasharray="3 6" />
              <XAxis
                dataKey="stage"
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#777281", fontSize: 10.5, fontWeight: 600 }}
                interval={0}
                dy={8}
              />
              <YAxis
                axisLine={false}
                tickLine={false}
                tick={{ fill: "#9A95A6", fontSize: 10.5 }}
                tickFormatter={(value) => formatCompactINR(Number(value))}
                width={54}
              />
              <Tooltip content={<StageTooltip />} cursor={{ fill: "rgba(20,19,26,0.035)" }} />
              <Bar dataKey="value" radius={[7, 7, 7, 7]} maxBarSize={28} isAnimationActive={!reduceMotion} animationDuration={700}>
                {data.map((entry) => (
                  <Cell key={entry.stage} fill={STAGE_META[entry.stage].hex} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
        </div>
      )}

      <div className="mt-3 flex items-center justify-between gap-3 border-t border-line pt-3.5 text-[12px]">
        <span className="text-muted">
          Open pipeline <span className="font-bold text-ink">{formatCompactINR(openValue)}</span>
        </span>
        <Link
          href="/pipeline"
          className="inline-flex items-center gap-1 font-semibold text-primary transition-colors hover:text-primary-deep"
        >
          Open pipeline
          <ArrowUpRight className="h-3.5 w-3.5" />
        </Link>
      </div>
    </Card>
  );
}
