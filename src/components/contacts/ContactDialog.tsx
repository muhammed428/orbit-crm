"use client";

import { useState, type FormEvent } from "react";
import { AlertCircle } from "lucide-react";
import { Field, FormActions, Input, Select, Textarea } from "@/components/ui/Form";
import { Modal } from "@/components/ui/Modal";
import { errorMessage } from "@/lib/http";
import { TEAM } from "@/lib/team";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import { createContact, updateContact, type ContactInput } from "@/store/slices/contactsSlice";
import { addToast } from "@/store/slices/uiSlice";
import type { Contact } from "@/lib/types";

interface ContactDialogProps {
  open: boolean;
  onClose: () => void;
  contact?: Contact | null;
  onSaved?: (contact: Contact) => void;
}

export function ContactDialog({ open, onClose, contact, onSaved }: ContactDialogProps) {
  const isEdit = Boolean(contact);
  return (
    <Modal
      open={open}
      onClose={onClose}
      eyebrow="Contacts"
      title={isEdit ? "Edit contact" : "Add a new contact"}
      description={isEdit ? "Keep decision-makers and champions up to date." : "Capture the people behind your pipeline."}
      size="lg"
    >
      <ContactForm key={contact?.id ?? "new"} contact={contact ?? null} onClose={onClose} onSaved={onSaved} />
    </Modal>
  );
}

function ContactForm({
  contact,
  onClose,
  onSaved,
}: {
  contact: Contact | null;
  onClose: () => void;
  onSaved?: (contact: Contact) => void;
}) {
  const dispatch = useAppDispatch();
  const sessionUser = useAppSelector((state) => state.session.user);

  const [name, setName] = useState(contact?.name ?? "");
  const [role, setRole] = useState(contact?.role ?? "");
  const [company, setCompany] = useState(contact?.company ?? "");
  const [email, setEmail] = useState(contact?.email ?? "");
  const [phone, setPhone] = useState(contact?.phone ?? "");
  const [location, setLocation] = useState(contact?.location ?? "");
  const [tags, setTags] = useState(contact?.tags.join(", ") ?? "");
  const [ownerId, setOwnerId] = useState(contact?.ownerId ?? sessionUser?.id ?? "u1");
  const [notes, setNotes] = useState(contact?.notes ?? "");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);

  const tagPreview = Array.from(new Set(tags.split(",").map((t) => t.trim()).filter(Boolean)));

  const handleSubmit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const nextErrors: Record<string, string> = {};
    if (name.trim().length < 2) nextErrors.name = "Enter the contact's full name.";
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(email.trim())) nextErrors.email = "Enter a valid email address.";
    setErrors(nextErrors);
    if (Object.keys(nextErrors).length > 0) return;

    const input: ContactInput = {
      name: name.trim(),
      role: role.trim(),
      company: company.trim(),
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      location: location.trim(),
      tags: tagPreview,
      ownerId,
      notes: notes.trim(),
    };

    setSaving(true);
    setFormError(null);
    try {
      const saved = contact
        ? await dispatch(updateContact({ id: contact.id, input })).unwrap()
        : await dispatch(createContact(input)).unwrap();
      setSaving(false);
      dispatch(
        addToast({
          message: contact ? `${saved.name} updated` : `${saved.name} added to contacts`,
          description: contact ? "Contact details saved." : "You can now log tasks and link deals to them.",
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
        <Field label="Full name" htmlFor="contact-name" error={errors.name} required>
          <Input
            id="contact-name"
            value={name}
            onChange={(event) => setName(event.target.value)}
            placeholder="e.g. Meera Iyer"
            autoComplete="off"
          />
        </Field>
        <Field label="Role" htmlFor="contact-role">
          <Input
            id="contact-role"
            value={role}
            onChange={(event) => setRole(event.target.value)}
            placeholder="e.g. Founder"
            autoComplete="off"
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Company" htmlFor="contact-company">
          <Input
            id="contact-company"
            value={company}
            onChange={(event) => setCompany(event.target.value)}
            placeholder="e.g. Nova Fitness"
            autoComplete="off"
          />
        </Field>
        <Field label="Location" htmlFor="contact-location">
          <Input
            id="contact-location"
            value={location}
            onChange={(event) => setLocation(event.target.value)}
            placeholder="e.g. Mumbai"
            autoComplete="off"
          />
        </Field>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <Field label="Email" htmlFor="contact-email" error={errors.email} required>
          <Input
            id="contact-email"
            type="email"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            placeholder="name@company.com"
            autoComplete="off"
          />
        </Field>
        <Field label="Phone" htmlFor="contact-phone">
          <Input
            id="contact-phone"
            type="tel"
            value={phone}
            onChange={(event) => setPhone(event.target.value)}
            placeholder="+91 98XXX XXXXX"
            autoComplete="off"
          />
        </Field>
      </div>

      <Field label="Tags" htmlFor="contact-tags" hint="Comma-separated, e.g. Decision maker, Hot, Retainer">
        <Input
          id="contact-tags"
          value={tags}
          onChange={(event) => setTags(event.target.value)}
          placeholder="Decision maker, Hot, Retainer"
          autoComplete="off"
        />
        {tagPreview.length > 0 ? (
          <div className="mt-2 flex flex-wrap gap-1.5">
            {tagPreview.slice(0, 10).map((tag) => (
              <span key={tag} className="rounded-full bg-lilac px-2.5 py-0.5 text-[11px] font-semibold text-primary-deep">
                {tag}
              </span>
            ))}
          </div>
        ) : null}
      </Field>

      <Field label="Owner" htmlFor="contact-owner">
        <Select id="contact-owner" value={ownerId} onChange={(event) => setOwnerId(event.target.value)}>
          {TEAM.map((member) => (
            <option key={member.id} value={member.id}>
              {member.name} · {member.role}
            </option>
          ))}
        </Select>
      </Field>

      <Field label="Notes" htmlFor="contact-notes" hint="Context, preferences and next steps — only your team sees this.">
        <Textarea
          id="contact-notes"
          value={notes}
          onChange={(event) => setNotes(event.target.value)}
          placeholder="What should the team know before reaching out?"
          rows={3}
        />
      </Field>

      <FormActions onCancel={onClose} saving={saving} submitLabel={contact ? "Save changes" : "Add contact"} />
    </form>
  );
}
