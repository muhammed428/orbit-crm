"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle } from "lucide-react";
import { Field, FormActions, Input, Select, Textarea } from "@/components/ui/Form";
import { Modal } from "@/components/ui/Modal";
import { errorMessage } from "@/lib/http";
import { TEAM } from "@/lib/team";
import { LEAD_SOURCES, LEAD_STATUSES, type Lead, type LeadSource, type LeadStatus } from "@/lib/types";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { createLead, updateLead, type LeadInput } from "@/store/slices/leadsSlice";
import { addToast } from "@/store/slices/uiSlice";

interface LeadDialogProps {
  open: boolean;
  onClose: () => void;
  lead?: Lead | null;
  onSaved?: (lead: Lead) => void;
}

export function LeadDialog({ open, onClose, lead, onSaved }: LeadDialogProps) {
  const isEdit = Boolean(lead);
  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="Leads"
      title={isEdit ? "Edit lead" : "Add a new lead"}
      description={
        isEdit
          ? "Update qualification details, score and estimated value."
          : "Capture an enquiry before it goes cold. You can convert it to a deal at any time."
      }
      size="lg"
    >
      <LeadForm key={lead?.id ?? "new"} lead={lead ?? null} onClose={onClose} onSaved={onSaved} />
    </Modal>
  );
}

const SCORE_TONE = (score: number) => {
  if (score >= 70) return { text: "text-[#047857]", bg: "bg-[#E7F8F1]", label: "Hot" };
  if (score >= 40) return { text: "text-[#B45309]", bg: "bg-[#FFF6E5]", label: "Warm" };
  return { text: "text-[#BE123C]", bg: "bg-[#FFF1F2]", label: "Cool" };
};

function LeadForm({
  lead,
  onClose,
  onSaved,
}: {
  lead: Lead | null;
  onClose: () => void;
  onSaved?: (lead: Lead) => void;
}) {
  const dispatch = useAppDispatch();
  const sessionUser = useAppSelector((state) => state.session.user);

  const [name, setName] = useState(lead?.name ?? "");
  const [company, setCompany] = useState(lead?.company ?? "");
  const [email, setEmail] = useState(lead?.email ?? "");
  const [phone, setPhone] = useState(lead?.phone ?? "");
  const [source, setSource] = useState<LeadSource>(lead?.source ?? "Website");
  const [status, setStatus] = useState<LeadStatus>(lead?.status ?? "New");
  const [score, setScore] = useState(lead?.score ?? 50);
  const [value, setValue] = useState(lead ? String(lead.value) : "");
  const [ownerId, setOwnerId] = useState(lead?.ownerId ?? sessionUser?.id ?? "u1");
  const [notes, setNotes] = useState(lead?.notes ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const tone = SCORE_TONE(score);

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) nextErrors.name = "Enter the lead's full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) nextErrors.email = "Enter a valid email address.";
    const numericValue = value.trim() === "" ? 0 : Number(value);
    if (!Number.isFinite(numericValue) || numericValue < 0) nextErrors.value = "Enter a valid estimated value.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const input: LeadInput = {
      name: name.trim(),
      company: company.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      source,
      status,
      score: Math.round(score),
      value: Math.round(numericValue),
      ownerId,
      notes: notes.trim(),
    };

    setSaving(true);
    setFormError(null);
    try {
      const saved = lead
        ? await dispatch(updateLead({ id: lead.id, input })).unwrap()
        : await dispatch(createLead(input)).unwrap();
      setSaving(false);
      dispatch(
        addToast({
          message: lead ? `${saved.name} updated` : `${saved.name} added as a lead`,
          description: lead ? "Lead details saved." : `${saved.source} · score ${saved.score} · ${new Intl.NumberFormat("en-IN", { style: "currency", currency: "INR", notation: "compact", maximumFractionDigits: 1 }).format(saved.value)}`,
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

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Full name" htmlFor="lead-name" error={errors.name} required>
          <Input id="lead-name" value={name} onChange={(event) => setName(event.target.value)} placeholder="e.g. Riya Kapoor" autoComplete="off" />
        </Field>
        <Field label="Company" htmlFor="lead-company">
          <Input id="lead-company" value={company} onChange={(event) => setCompany(event.target.value)} placeholder="e.g. Bloom & Berry" autoComplete="off" />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email" htmlFor="lead-email" error={errors.email} required>
          <Input id="lead-email" type="email" value={email} onChange={(event) => setEmail(event.target.value)} placeholder="name@company.com" autoComplete="off" />
        </Field>
        <Field label="Phone" htmlFor="lead-phone">
          <Input id="lead-phone" type="tel" value={phone} onChange={(event) => setPhone(event.target.value)} placeholder="+91 98XXX XXXXX" autoComplete="off" />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-3">
        <Field label="Source" htmlFor="lead-source">
          <Select id="lead-source" value={source} onChange={(event) => setSource(event.target.value as LeadSource)}>
            {LEAD_SOURCES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Status" htmlFor="lead-status">
          <Select id="lead-status" value={status} onChange={(event) => setStatus(event.target.value as LeadStatus)}>
            {LEAD_STATUSES.map((item) => (
              <option key={item} value={item}>
                {item}
              </option>
            ))}
          </Select>
        </Field>
        <Field label="Owner" htmlFor="lead-owner">
          <Select id="lead-owner" value={ownerId} onChange={(event) => setOwnerId(event.target.value)}>
            {TEAM.map((member) => (
              <option key={member.id} value={member.id}>
                {member.name}
              </option>
            ))}
          </Select>
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Estimated value (₹)" htmlFor="lead-value" error={errors.value}>
          <Input
            id="lead-value"
            type="number"
            min={0}
            step={5000}
            inputMode="numeric"
            value={value}
            onChange={(event) => setValue(event.target.value)}
            placeholder="e.g. 250000"
          />
        </Field>
        <Field label="Lead score" htmlFor="lead-score">
          <div className="flex h-11 items-center gap-3 rounded-xl border border-line-strong bg-white px-3.5">
            <input
              id="lead-score"
              type="range"
              min={0}
              max={100}
              value={score}
              onChange={(event) => setScore(Number(event.target.value))}
              className="h-1.5 min-w-0 flex-1 cursor-pointer accent-[#5B4BFF]"
            />
            <span className={`inline-flex min-w-[68px] items-center justify-center gap-1 rounded-full px-2.5 py-1 text-[11.5px] font-bold ${tone.bg} ${tone.text}`}>
              {score} · {tone.label}
            </span>
          </div>
        </Field>
      </div>

      <Field label="Notes" htmlFor="lead-notes">
        <Textarea
          id="lead-notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="Where did they come from, what do they need, and what's the next step?"
          rows={3}
        />
      </Field>

      <FormActions onCancel={onClose} saving={saving} submitLabel={lead ? "Save changes" : "Add lead"} />
    </form>
  );
}
