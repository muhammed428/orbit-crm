"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Form";
import { DealDialog } from "@/components/pipeline/DealDialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { StagePill } from "@/components/ui/Badges";
import { fetchDeals, deleteDeal, changeDealStage } from "@/store/slices/dealsSlice";
import { setDealFilters } from "@/store/slices/filtersSlice";
import { ownerName } from "@/lib/team";
import { formatCompactINR } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { cx } from "@/lib/format";
import { DEAL_STAGES, type Deal, type DealStage } from "@/lib/types";

export function PipelineView() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((state) => state.filters.deals);
  const deals = useAppSelector((state) => state.deals.items);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Deal | null>(null);
  const [deleting, setDeleting] = useState<Deal | null>(null);

  useEffect(() => {
    void dispatch(fetchDeals({ q: filters.q }));
  }, [dispatch, filters.q]);

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (deal: Deal) => {
    setEditing(deal);
    setDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    void dispatch(deleteDeal(deleting.id));
    setDeleting(null);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">Pipeline</p>
          <h2 className="mt-1.5 font-display text-[27px] font-extrabold tracking-[-0.04em] text-ink">Deals</h2>
          <p className="mt-2 text-[13px] text-muted">{deals.length} deals across {DEAL_STAGES.length} stages</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add deal
        </Button>
      </div>

      {/* Search */}
      <div className="rounded-3xl border border-line bg-white p-4">
        <div className="relative">
          <Input
            value={filters.q}
            onChange={(event) => dispatch(setDealFilters({ q: event.target.value }))}
            placeholder="Search deals"
            className="pl-9"
          />
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        </div>
      </div>

      {/* Kanban columns */}
      <div className="flex gap-4 overflow-x-auto pb-2">
        {DEAL_STAGES.map((stage) => {
          const stageDeals = deals.filter((deal) => deal.stage === stage);
          return (
            <div
              key={stage}
              className={cx("flex w-72 shrink-0 flex-col rounded-3xl border border-line bg-white p-3 shadow-card")}
            >
              <div className="flex items-center justify-between gap-2 px-1 pb-3">
                <StagePill stage={stage} />
                <span className="text-[11.5px] font-semibold text-muted">{stageDeals.length}</span>
              </div>
              <div className="space-y-2">
                {stageDeals.map((deal) => (
                  <div
                    key={deal.id}
                    className="rounded-2xl border border-line bg-paper p-3 transition-colors hover:border-ink/15"
                  >
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-[13px] font-semibold text-ink">{deal.title}</p>
                      <StagePill stage={deal.stage} className="shrink-0" />
                    </div>
                    <p className="mt-1 truncate text-[12px] text-muted">{deal.company || "—"}</p>
                    <div className="mt-2 flex items-center justify-between gap-2">
                      <span className="text-[12.5px] font-bold text-ink">{formatCompactINR(deal.value)}</span>
                      <span className="text-[11px] text-muted">{ownerName(deal.ownerId)}</span>
                    </div>
                    <div className="mt-2">
                      <Select
                        value={deal.stage}
                        onChange={(event) => void dispatch(changeDealStage({ id: deal.id, stage: event.target.value as DealStage }))}
                        className="h-8 text-[12px]"
                        aria-label={`Move ${deal.title} to stage`}
                      >
                        {DEAL_STAGES.map((stageOption) => (
                          <option key={stageOption} value={stageOption}>
                            {stageOption}
                          </option>
                        ))}
                      </Select>
                    </div>
                    <div className="mt-2 flex items-center gap-1">
                      <button
                        type="button"
                        onClick={() => openEdit(deal)}
                        aria-label={`Edit ${deal.title}`}
                        className="grid h-7 w-7 place-items-center rounded-lg text-muted transition-colors hover:bg-paper hover:text-ink"
                      >
                        <Pencil className="h-3.5 w-3.5" />
                      </button>
                      <button
                        type="button"
                        onClick={() => setDeleting(deal)}
                        aria-label={`Delete ${deal.title}`}
                        className="grid h-7 w-7 place-items-center rounded-lg text-muted transition-colors hover:bg-paper hover:text-rose"
                      >
                        <Trash2 className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))}
                {stageDeals.length === 0 ? (
                  <p className="px-2 py-4 text-center text-[11.5px] text-muted">No deals</p>
                ) : null}
              </div>
            </div>
          );
        })}
      </div>

      {/* Create / edit dialog */}
      <DealDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        deal={editing}
        onSaved={() => {
          setDialogOpen(false);
          void dispatch(fetchDeals({ q: filters.q }));
        }}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title="Delete deal"
        description={`Delete ${deleting?.title ?? "this deal"}? This can't be undone.`}
      />
    </div>
  );
}
