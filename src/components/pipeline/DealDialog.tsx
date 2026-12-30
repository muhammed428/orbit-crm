"use client";

import { useEffect, useState, type FormEvent } from "react";
import { AlertCircle } from "lucide-react";
import { Field, FormActions, Input, Select, Textarea } from "@/components/ui/Form";
import { Modal } from "@/components/ui/Modal";
import { addDays, toDateInputValue } from "@/lib/dates";
import { apiFetch, errorMessage } from "@/lib/http";
import { TEAM, ownerFirstName } from "@/lib/team";
import { DEAL_STAGES, STAGE_PROBABILITY, type Contact, type Deal, type DealStage } from "@/lib/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { createDeal, updateDeal, type DealInput } from "@/store/slices/dealsSlice";
import { addToast } from "@/store/slices/uiSlice";

interface DealDialogProps {
  open: boolean;
  onClose: () => void;
  deal?: Deal | null;
  onSaved?: (deal: Deal) => void;
}

export function DealDialog({ open, onClose, deal, onSaved }: DealDialogProps) {
  const isEdit = Boolean(deal);
  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="Pipeline"
      title={isEdit ? "Edit deal" : "Add a new deal"}
      description={
        isEdit
          ? "Adjust value, stage, close date or the people involved."
          : "Create an opportunity and choose where it enters your pipeline."
      }
      size="lg"
    >
      <DealForm key={deal?.id ?? "new"} deal={deal ?? null} onClose={onClose} onSaved={onSaved} />
    </Modal>
  );
}

function DealForm({
  deal,
  onClose,
  onSaved,
}: {
  deal: Deal | null;
  onClose: () => void;
  onSaved?: (deal: Deal) => void;
}) {
  const dispatch = useAppDispatch();
  const sessionUser = useAppSelector((state) => state.session.user);

  const [contacts, setContacts] = useState<Contact[]>([]);
  const [contactsLoading, setContactsLoading] = useState(true);
  const [title, setTitle] = useState(deal?.title ?? "");
  const [company, setCompany] = useState(deal?.company ?? "");
  const [contactId, setContactId] = useState(deal?.contactId ?? "");
  const [value, setValue] = useState(deal ? String(deal.value) : "");
  const [stage, setStage] = useState<DealStage>(deal?.stage ?? "New");
  const [probability, setProbability] = useState(deal?.probability ?? STAGE_PROBABILITY.New);
  const [expectedCloseDate, setExpectedCloseDate] = useState(
    deal?.expectedCloseDate ?? toDateInputValue(addDays(new Date(), 30)),
  );
  const [ownerId, setOwnerId] = useState(deal?.ownerId ?? sessionUser?.id ?? "u1");
  const [lostReason, setLostReason] = useState(deal?.lostReason ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    let active = true;
    apiFetch<{ contacts: Contact[] }>("/api/contacts")
      .then((data) => {
        if (active) setContacts(data.contacts);
      })
      .catch(() => {
        if (active) setContacts([]);
      })
      .finally(() => {
        if (active) setContactsLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleStageChange = (next: DealStage) => {
    setStage(next);
    if (next === "Won") setProbability(100);
    else if (next === "Lost") setProbability(0);
    else setProbability(STAGE_PROBABILITY[next]);
  };

  const handleContactChange = (nextId: string) => {
    setContactId(nextId);
    const match = contacts.find((contact) => contact.id === nextId);
    if (match?.company) setCompany(match.company);
  };

  const effectiveProbability = stage === "Won" ? 100 : stage === "Lost" ? 0 : probability;

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    const numericValue = Number(value);
    if (title.trim().length < 2) nextErrors.title = "Give this deal a clear title.";
    if (!company.trim()) nextErrors.company = "Company is required.";
    if (!value.trim() || !Number.isFinite(numericValue) || numericValue <= 0) {
      nextErrors.value = "Enter a deal value greater than zero.";
    }
    if (!expectedCloseDate) nextErrors.expectedCloseDate = "Choose an expected close date.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const input: DealInput = {
      title: title.trim(),
      company: company.trim(),
      contactId: contactId || null,
      value: Math.round(numericValue),
      stage,
      probability: effectiveProbability,
      expectedCloseDate,
      ownerId,
      ...(stage === "Lost" && lostReason.trim() ? { lostReason: lostReason.trim() } : {}),
    };

    setSaving(true);
    setFormError(null);
    try {
      const saved = deal
        ? await dispatch(updateDeal({ id: deal.id, input })).unwrap()
        : await dispatch(createDeal(input)).unwrap();
      setSaving(false);
      dispatch(
        addToast({
          message: deal ? "Deal updated" : "Deal added to pipeline",
          description: `${saved.title} · ${saved.stage} · assigned to ${ownerFirstName(saved.ownerId)}`,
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

      <Field label="Deal title" htmlFor="deal-title" error={errors.title} required>
        <Input
          id="deal-title"
          value={title}
          onChange={(event) => setTitle(event.target.value)}
          placeholder="e.g. Finlytics — Product Launch Campaign"
          autoComplete="off"
        />
      </Field>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Company" htmlFor="deal-company" error={errors.company} required>
          <Input id="deal-company" value={company} onChange={(event) => setCompany(event.target.value)} placeholder="e.g. Finlytics" autoComplete="off" />
        </Field>
        <Field label="Primary contact" htmlFor="deal-contact">
          <Select id="deal-contact" value={contactId} onChange={(event) => handleContactChange(event.target.value)}>
            <option value="">{contactsLoading ? "Loading contacts…" : "No contact linked"}</option>
            {contacts.map((contact) => (
              <option key={contact.id} value={contact.id}>
                {contact.name}{contact.company ? ` · ${contact.company}` : ""}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Deal value (₹)" htmlFor="deal-value" error={errors.value} required>
          <Input
            id="deal-value"
            type="number"
            min={1}
            step={5000}
            inputMode="numeric"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="e.g. 450000"
          />
        </Field>
        <Field label="Expected close date" htmlFor="deal-close" error={errors.expectedCloseDate} required>
          <Input
            id="deal-close"
            type="date"
            value={expectedCloseDate}
            onChange={(event) => setExpectedCloseDate(event.target.value)}
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Stage" htmlFor="deal-stage">
          <Select id="deal-stage" value={stage} onChange={(event) => handleStageChange(event.target.value as DealStage)}>
            {DEAL_STAGES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Owner" htmlFor="deal-owner">
          <Select id="deal-owner" value={ownerId} onChange={(event) => setOwnerId(event.target.value)}>
            {TEAM.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name} · {member.role}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <Field label="Win probability" htmlFor="deal-probability">
        <div className="flex h-11 items-center gap-3 rounded-xl border border-line-strong bg-white px-3.5">
          <input
            id="deal-probability"
            type="range"
            min={0}
            max={100}
            step={5}
            value={effectiveProbability}
            disabled={stage === "Won" || stage === "Lost"}
            onChange={(event) => setProbability(Number(event.target.value))}
            className="h-1.5 min-w-0 flex-1 cursor-pointer accent-[#5B4BFF] disabled:cursor-not-allowed disabled:opacity-50"
          />
          <span className="w-12 text-right font-display text-[14px] font-bold tabular text-ink">{effectiveProbability}%</span>
        </div>
      </Field>

      {stage === "Lost" ? (
        <Field label="Reason for losing (optional)" htmlFor="deal-lost-reason">
          <Textarea
            id="deal-lost-reason"
            value={lostReason}
            onChange={(event) => setLostReason(event.target.value)}
            placeholder="e.g. Budget moved to next quarter"
            rows={2}
          />
        </Field>
      ) : null}

      <FormActions onCancel={onClose} saving={saving} submitLabel={deal ? "Save changes" : "Add deal"} />
    </form>
  );
}
