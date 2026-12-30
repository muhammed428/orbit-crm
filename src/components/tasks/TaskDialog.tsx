"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle } from "lucide-react";
import { Field, FormActions, Input, Select } from "@/components/ui/Form";
import { TASK_TYPE_META } from "@/components/ui/Badges";
import { Modal } from "@/components/ui/Modal";
import { toDateTimeLocalValue } from "@/lib/dates";
import { apiFetch, errorMessage } from "@/lib/http";
import { cx } from "@/lib/format";
import { TEAM } from "@/lib/team";
import { TASK_TYPES, type Contact, type Deal, type Task, type TaskType } from "@/lib/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { createTask, updateTask, type TaskInput } from "@/store/slices/tasksSlice";
import { addToast } from "@/store/slices/uiSlice";

interface TaskDialogProps {
  open: boolean;
  onClose: () => void;
  task?: Task | null;
  defaultContactId?: string | null;
  defaultDealId?: string | null;
  onSaved?: (task: Task) => void;
}

function defaultDueLocal(): string {
  const d = new Date();
  d.setMinutes(d.getMinutes() + 60, 0, 0);
  d.setMinutes(Math.ceil(d.getMinutes() / 30) * 30);
  return toDateTimeLocalValue(d);
}

export function TaskDialog({ open, onClose, task, defaultContactId, defaultDealId, onSaved }: TaskDialogProps) {
  const isEdit = Boolean(task);
  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="Follow-ups"
      title={isEdit ? "Edit follow-up" : "Schedule a follow-up"}
      description={
        isEdit
          ? "Update the due time, channel or the people involved."
          : "Never let a warm conversation go cold — set a reminder for your next touchpoint."
      }
      size="md"
    >
      <TaskForm
        key={task?.id ?? "new"}
        task={task ?? null}
        defaultContactId={defaultContactId ?? null}
        defaultDealId={defaultDealId ?? null}
        onClose={onClose}
        onSaved={onSaved}
      />
    </Modal>
  );
}

function TaskForm({
  task,
  defaultContactId,
  defaultDealId,
  onClose,
  onSaved,
}: {
  task: Task | null;
  defaultContactId: string | null;
  defaultDealId: string | null;
  onClose: () => void;
  onSaved?: (task: Task) => void;
}) {
  const dispatch = useAppDispatch();
  const sessionUser = useAppSelector((state) => state.session.user);

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [deals, setDeals] = useState<Deal[]>([]);
  const [loadingOptions, setLoadingOptions] = useState(true);
  const [title, setTitle] = useState(task?.title ?? "");
  const [type, setType] = useState<TaskType>(task?.type ?? "Call");
  const [dueLocal, setDueLocal] = useState(task ? toDateTimeLocalValue(task.dueDate) : defaultDueLocal());
  const [contactId, setContactId] = useState(task?.relatedContactId ?? defaultContactId ?? "");
  const [dealId, setDealId] = useState(task?.relatedDealId ?? defaultDealId ?? "");
  const [ownerId, setOwnerId] = useState(task?.ownerId ?? sessionUser?.id ?? "u1");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([
      apiFetch<{ contacts: Contact[] }>("/api/contacts"),
      apiFetch<{ deals: Deal[] }>("/api/deals"),
    ])
      .then(([contactsData, dealsData]) => {
        if (!active) return;
        setContacts(contactsData.contacts);
        setDeals(dealsData.deals);
      })
      .catch(() => {
        // The form still works without relations if the options fail to load.
      })
      .finally(() => {
        if (active) setLoadingOptions(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleDealChange = (nextId: string) => {
    setDealId(nextId);
    if (!contactId && nextId) {
      const match = deals.find((deal) => deal.id === nextId);
      if (match?.contactId) setContactId(match.contactId);
    }
  };

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (title.trim().length < 2) nextErrors.title = "What's this follow-up about?";
    const parsed = new Date(dueLocal);
    if (!dueLocal || Number.isNaN(parsed.getTime())) nextErrors.dueDate = "Choose a valid due date and time.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const input: TaskInput = {
      title: title.trim(),
      type,
      dueDate: parsed.toISOString(),
      relatedContactId: contactId || null,
      relatedDealId: dealId || null,
      ownerId,
    };

    setSaving(true);
    setFormError(null);
    try {
      const saved = task
        ? await dispatch(updateTask({ id: task.id, input })).unwrap()
        : await dispatch(createTask(input)).unwrap();
      setSaving(false);
      dispatch(
        addToast({
          message: task ? "Follow-up updated" : "Follow-up scheduled",
          description: `${TASK_TYPE_META[saved.type].label} · ${new Date(saved.dueDate).toLocaleString("en-IN", { day: "numeric", month: "short", hour: "numeric", minute: "2-digit" })}`,
          tone: "success",
        }),
      );
      onSaved?.(saved);
      onClose();
    } catch (error) {
      setSaving(false);
      setFormError(errorMessage(error));
    }
  };

  return (
    <form onSubmit={handleSubmit} noValidate className="space-y-4">
      {formError ? (
        <div className="flex items-start gap-2.5 rounded-xl border border-rose/20 bg-rose/5 px-3.5 py-3 text-[12.5px] font-medium text-rose" role="alert">
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{formError}</span>
        </div>
      ) : null}

      <Field label="What needs to happen?" htmlFor="task-title" error={errors.title} required>
        <Input
          id="task-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Send revised proposal to Finlytics"
          autoComplete="off"
        />
      </Field>

      <div>
        <p className="mb-1.5 text-[12px] font-semibold uppercase tracking-[0.08em] text-ink-soft">Channel</p>
        <div className="grid grid-cols-2 gap-2 sm:grid-cols-4" role="group" aria-label="Follow-up type">
          {TASK_TYPES.map((item) => {
            const meta = TASK_TYPE_META[item];
            const Icon = meta.icon;
            const active = type === item;
            return (
              <button
                key={item}
                type="button"
                onClick={() => setType(item)}
                aria-pressed={active}
                className={cx(
                  "flex h-11 items-center justify-center gap-2 rounded-xl border text-[12.5px] font-semibold transition-all",
                  active
                    ? "border-primary bg-lilac text-primary-deep shadow-[0_6px_16px_-10px_rgba(91,75,255,0.8)]"
                    : "border-line-strong bg-white text-ink-soft hover:border-ink/20 hover:bg-paper",
                )}
              >
                <Icon className="h-4 w-4" />
                {item}
              </button>
            );
          })}
        </div>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Due date & time" htmlFor="task-due" error={errors.dueDate} required>
          <Input id="task-due" type="datetime-local" value={dueLocal} onChange={(event) => setDueLocal(event.target.value)} />
        </Field>
        <Field label="Owner" htmlFor="task-owner">
          <Select id="task-owner" value={ownerId} onChange={(event) => setOwnerId(event.target.value)}>
            {TEAM.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name} · {member.role}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Related contact" htmlFor="task-contact">
          <Select id="task-contact" value={contactId} onChange={(event) => setContactId(event.target.value)}>
            <option value="">{loadingOptions ? "Loading contacts…" : "No contact linked"}</option>
            {contacts.map((contact) => (
              <option key={contact.id} value={contact.id}>
                {contact.name}{contact.company ? ` · ${contact.company}` : ""}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Related deal" htmlFor="task-deal">
          <Select id="task-deal" value={dealId} onChange={(event) => handleDealChange(event.target.value)}>
            <option value="">{loadingOptions ? "Loading deals…" : "No deal linked"}</option>
            {deals.map((deal) => (
              <option key={deal.id} value={deal.id}>
                {deal.company} · {deal.stage}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <FormActions onCancel={onClose} saving={saving} submitLabel={task ? "Save follow-up" : "Schedule follow-up"} />
    </form>
  );
}
