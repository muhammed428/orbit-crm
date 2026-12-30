"use client";

import { useEffect, useState } from "react";
import { Check, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input } from "@/components/ui/Form";
import { TaskDialog } from "@/components/tasks/TaskDialog";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { TaskTypeTile } from "@/components/ui/Badges";
import { fetchTasks, toggleTask, deleteTask } from "@/store/slices/tasksSlice";
import { setTaskFilters } from "@/store/slices/filtersSlice";
import { ownerName } from "@/lib/team";
import { cx, dueMeta } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { Task, TaskFilter } from "@/lib/types";

const TASK_FILTERS: TaskFilter[] = ["all", "today", "overdue", "upcoming", "completed"];

const TASK_FILTER_LABELS: Record<TaskFilter, string> = {
  all: "All",
  today: "Today",
  overdue: "Overdue",
  upcoming: "Upcoming",
  completed: "Completed",
};

export function TasksView() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((state) => state.filters.tasks);
  const tasks = useAppSelector((state) => state.tasks.items);
  const counts = useAppSelector((state) => state.tasks.counts);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Task | null>(null);
  const [deleting, setDeleting] = useState<Task | null>(null);

  useEffect(() => {
    void dispatch(fetchTasks({ filter: filters.filter }));
  }, [dispatch, filters.filter]);

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (task: Task) => {
    setEditing(task);
    setDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    void dispatch(deleteTask(deleting.id));
    setDeleting(null);
  };

  const visible = tasks.filter((task) => !filters.q || task.title.toLowerCase().includes(filters.q.toLowerCase()));

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">Workspace</p>
          <h2 className="mt-1.5 font-display text-[27px] font-extrabold tracking-[-0.04em] text-ink">Follow-ups</h2>
          <p className="mt-2 text-[13px] text-muted">
            {counts.all} total · {counts.overdue} overdue · {counts.upcoming} upcoming
          </p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add follow-up
        </Button>
      </div>

      {/* Search + filter chips */}
      <div className="space-y-3 rounded-3xl border border-line bg-white p-4">
        <div className="relative">
          <Input
            value={filters.q}
            onChange={(event) => dispatch(setTaskFilters({ q: event.target.value }))}
            placeholder="Search follow-ups"
            className="pl-9"
          />
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        </div>
        <div className="flex flex-wrap gap-2">
          {TASK_FILTERS.map((filter) => (
            <button
              key={filter}
              type="button"
              onClick={() => dispatch(setTaskFilters({ filter }))}
              className={cx(
                "rounded-full px-3 py-1.5 text-[12px] font-semibold transition-colors",
                filters.filter === filter ? "bg-lilac text-primary-deep" : "bg-paper text-muted hover:text-ink",
              )}
            >
              {TASK_FILTER_LABELS[filter]}
            </button>
          ))}
        </div>
      </div>

      {/* Task list */}
      <Card>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h3 className="font-display text-[16px] font-bold tracking-[-0.02em] text-ink">All follow-ups</h3>
            <p className="mt-0.5 text-[12px] text-muted">Tap a row to toggle completion or edit.</p>
          </div>
          <span className="text-[12px] font-semibold text-muted">{visible.length} shown</span>
        </div>
        <ul>
          {visible.map((task) => {
            const due = dueMeta(task.dueDate, task.completed);
            return (
              <li key={task.id} className="flex items-center gap-3 border-b border-line/70 px-5 py-3 last:border-0">
                <button
                  type="button"
                  onClick={() => void dispatch(toggleTask({ id: task.id, completed: !task.completed }))}
                  aria-label={task.completed ? `Reopen follow-up "${task.title}"` : `Complete follow-up "${task.title}"`}
                  className="grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 border-line-strong text-transparent transition-all hover:scale-110 hover:border-mint hover:bg-mint hover:text-white"
                >
                  {task.completed ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
                </button>
                <TaskTypeTile type={task.type} className="h-9 w-9 rounded-[11px]" />
                <div className="min-w-0 flex-1">
                  <p className={cx("truncate text-[13px] font-semibold", task.completed ? "text-muted" : "text-ink")}>{task.title}</p>
                  <p className="truncate text-[11.5px] text-muted">{due.label}</p>
                </div>
                <div className="hidden w-24 text-[12px] text-muted lg:block">{ownerName(task.ownerId)}</div>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(task)}
                    aria-label={`Edit ${task.title}`}
                    className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-paper hover:text-ink"
                  >
                    <Pencil className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleting(task)}
                    aria-label={`Delete ${task.title}`}
                    className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-paper hover:text-rose"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </li>
            );
          })}
          {visible.length === 0 ? (
            <li className="px-5 py-10 text-center text-[13px] text-muted">No follow-ups match the current filters.</li>
          ) : null}
        </ul>
      </Card>

      {/* Create / edit dialog */}
      <TaskDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        task={editing}
        defaultContactId={editing?.relatedContactId ?? null}
        defaultDealId={editing?.relatedDealId ?? null}
        onSaved={() => {
          setDialogOpen(false);
          void dispatch(fetchTasks({ filter: filters.filter }));
        }}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title="Delete follow-up"
        description={`Delete ${deleting?.title ?? "this follow-up"}? This can't be undone.`}
      />
    </div>
  );
}
