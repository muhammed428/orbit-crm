"use client";

import { useEffect, useState } from "react";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Form";
import { LeadDialog } from "@/components/leads/LeadDialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { LeadStatusPill, SourcePill } from "@/components/ui/Badges";
import { fetchLeads, deleteLead, changeLeadStatus } from "@/store/slices/leadsSlice";
import { setLeadFilters } from "@/store/slices/filtersSlice";
import { ownerName } from "@/lib/team";
import { formatCompactINR } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { LEAD_STATUSES, LEAD_SOURCES, type Lead, type LeadStatus } from "@/lib/types";

export function LeadsView() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((state) => state.filters.leads);
  const leads = useAppSelector((state) => state.leads.items);
  const counts = useAppSelector((state) => state.leads.counts);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Lead | null>(null);
  const [deleting, setDeleting] = useState<Lead | null>(null);

  useEffect(() => {
    void dispatch(fetchLeads({ q: filters.q, status: filters.status, source: filters.source }));
  }, [dispatch, filters.q, filters.status, filters.source]);

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (lead: Lead) => {
    setEditing(lead);
    setDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    void dispatch(deleteLead(deleting.id));
    setDeleting(null);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">Workspace</p>
          <h2 className="mt-1.5 font-display text-[27px] font-extrabold tracking-[-0.04em] text-ink">Leads</h2>
          <p className="mt-2 text-[13px] text-muted">
            {counts.all} total · {counts.new} new · {counts.contacted} contacted
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add lead
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-3xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:gap-3">
        <div className="relative flex-1">
          <Input
            value={filters.q}
            onChange={(event) => dispatch(setLeadFilters({ q: event.target.value }))}
            placeholder="Search name, company or email"
            className="pl-9"
          />
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        </div>
        <Select
          value={filters.status}
          onChange={(event) => dispatch(setLeadFilters({ status: event.target.value as LeadStatus | "" }))}
          className="sm:w-36"
          aria-label="Filter by status"
        >
          <option value="">All statuses</option>
          {LEAD_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </Select>
        <Select
          value={filters.source}
          onChange={(event) => dispatch(setLeadFilters({ source: event.target.value as (typeof LEAD_SOURCES)[number] | "" }))}
          className="sm:w-40"
          aria-label="Filter by source"
        >
          <option value="">All sources</option>
          {LEAD_SOURCES.map((source) => (
            <option key={source} value={source}>
              {source}
            </option>
          ))}
        </Select>
      </div>

      {/* Lead list */}
      <Card>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h3 className="font-display text-[16px] font-bold tracking-[-0.02em] text-ink">All leads</h3>
            <p className="mt-0.5 text-[12px] text-muted">Qualification, score and estimated value.</p>
          </div>
          <span className="text-[12px] font-semibold text-muted">{leads.length} total</span>
        </div>
        <ul>
          {leads.map((lead) => (
            <li
              key={lead.id}
              className="flex items-center gap-3 border-b border-line/70 px-5 py-3 last:border-0"
            >
              <Avatar name={lead.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-ink">{lead.name}</p>
                <p className="truncate text-[12px] text-muted">
                  {lead.company || "—"}
                  {lead.email ? ` · ${lead.email}` : ""}
                </p>
              </div>
              <div className="hidden gap-1 sm:flex">
                <SourcePill source={lead.source} />
                <LeadStatusPill status={lead.status} />
              </div>
              <div className="hidden w-24 text-[12px] text-muted lg:block">{ownerName(lead.ownerId)}</div>
              <div className="flex items-center gap-3">
                <span className="text-[12.5px] font-bold text-ink">{lead.score}</span>
                <span className="w-20 text-right text-[12px] font-semibold text-ink-soft">{formatCompactINR(lead.value)}</span>
                <button
                  type="button"
                  onClick={() => openEdit(lead)}
                  aria-label={`Edit ${lead.name}`}
                  className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-paper hover:text-ink"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(lead)}
                  aria-label={`Delete ${lead.name}`}
                  className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-paper hover:text-rose"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
          {leads.length === 0 ? (
            <li className="px-5 py-10 text-center text-[13px] text-muted">No leads match the current filters.</li>
          ) : null}
        </ul>
      </Card>

      {/* Create / edit dialog */}
      <LeadDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        lead={editing}
        onSaved={() => {
          setDialogOpen(false);
          void dispatch(fetchLeads({ q: filters.q, status: filters.status, source: filters.source }));
        }}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title="Delete lead"
        description={`Delete ${deleting?.name ?? "this lead"}? This can't be undone.`}
      />
    </div>
  );
}
