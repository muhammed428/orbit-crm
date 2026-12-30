"use client";

import { useEffect, useState } from "react";
import { Check, Eye, Pencil, Plus, Search, Trash2 } from "lucide-react";
import { Avatar } from "@/components/ui/Avatar";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { Input, Select } from "@/components/ui/Form";
import { TaskTypeTile } from "@/components/ui/Badges";
import { ConfirmDialog } from "@/components/ui/ConfirmDialog";
import { SlideOver } from "@/components/ui/SlideOver";
import { ContactDialog } from "@/components/contacts/ContactDialog";
import {
  clearContactDetail,
  deleteContact,
  fetchContactDetail,
  fetchContacts,
  toggleContactTask,
} from "@/store/slices/contactsSlice";
import { setContactFilters } from "@/store/slices/filtersSlice";
import { ownerName } from "@/lib/team";
import { formatRelative } from "@/lib/format";
import { useAppDispatch, useAppSelector } from "@/store/hooks";
import type { Contact } from "@/lib/types";

export function ContactsView() {
  const dispatch = useAppDispatch();
  const filters = useAppSelector((state) => state.filters.contacts);
  const contacts = useAppSelector((state) => state.contacts.items);
  const tags = useAppSelector((state) => state.contacts.tags);
  const detail = useAppSelector((state) => state.contacts.detail);

  const [dialogOpen, setDialogOpen] = useState(false);
  const [editing, setEditing] = useState<Contact | null>(null);
  const [deleting, setDeleting] = useState<Contact | null>(null);

  useEffect(() => {
    void dispatch(fetchContacts({ q: filters.q, tag: filters.tag }));
  }, [dispatch, filters.q, filters.tag]);

  const openCreate = () => {
    setEditing(null);
    setDialogOpen(true);
  };

  const openEdit = (contact: Contact) => {
    setEditing(contact);
    setDialogOpen(true);
  };

  const confirmDelete = () => {
    if (!deleting) return;
    void dispatch(deleteContact(deleting.id));
    setDeleting(null);
  };

  return (
    <div className="space-y-5">
      {/* Header */}
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-primary">Workspace</p>
          <h2 className="mt-1.5 font-display text-[27px] font-extrabold tracking-[-0.04em] text-ink">Contacts</h2>
          <p className="mt-2 text-[13px] text-muted">{contacts.length} people captured in your orbit</p>
        </div>
        <Button onClick={openCreate}>
          <Plus className="h-4 w-4" />
          Add contact
        </Button>
      </div>

      {/* Filters */}
      <div className="flex flex-col gap-3 rounded-3xl border border-line bg-white p-4 sm:flex-row sm:items-center sm:gap-3">
        <div className="relative flex-1">
          <Input
            value={filters.q}
            onChange={(event) => dispatch(setContactFilters({ q: event.target.value }))}
            placeholder="Search name, company or email"
            className="pl-9"
          />
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted" />
        </div>
        <Select
          value={filters.tag}
          onChange={(event) => dispatch(setContactFilters({ tag: event.target.value }))}
          className="sm:w-44"
          aria-label="Filter by tag"
        >
          <option value="">All tags</option>
          {tags.map((tag) => (
            <option key={tag} value={tag}>
              {tag}
            </option>
          ))}
        </Select>
      </div>

      {/* Contact list */}
      <Card>
        <div className="flex items-center justify-between border-b border-line px-5 py-4">
          <div>
            <h3 className="font-display text-[16px] font-bold tracking-[-0.02em] text-ink">All contacts</h3>
            <p className="mt-0.5 text-[12px] text-muted">Select a row to open the full profile.</p>
          </div>
          <span className="text-[12px] font-semibold text-muted">{contacts.length} total</span>
        </div>
        <ul>
          {contacts.map((contact) => (
            <li
              key={contact.id}
              className="flex items-center gap-3 border-b border-line/70 px-5 py-3 last:border-0"
            >
              <Avatar name={contact.name} size="sm" />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-semibold text-ink">{contact.name}</p>
                <p className="truncate text-[12px] text-muted">
                  {contact.role || "—"}
                  {contact.company ? ` · ${contact.company}` : ""}
                </p>
                <p className="truncate text-[11.5px] text-muted">{contact.email}</p>
              </div>
              <div className="hidden gap-1 sm:flex">
                {contact.tags.map((tag) => (
                  <span key={tag} className="rounded-full bg-lilac px-2 py-0.5 text-[10.5px] font-semibold text-primary-deep">
                    {tag}
                  </span>
                ))}
              </div>
              <div className="hidden w-24 text-[12px] text-muted lg:block">{ownerName(contact.ownerId)}</div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  onClick={() => void dispatch(fetchContactDetail(contact.id))}
                  aria-label={`Open ${contact.name}`}
                  className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-paper hover:text-ink"
                >
                  <Eye className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => openEdit(contact)}
                  aria-label={`Edit ${contact.name}`}
                  className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-paper hover:text-ink"
                >
                  <Pencil className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleting(contact)}
                  aria-label={`Delete ${contact.name}`}
                  className="grid h-8 w-8 place-items-center rounded-lg text-muted transition-colors hover:bg-paper hover:text-rose"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </li>
          ))}
          {contacts.length === 0 ? (
            <li className="px-5 py-10 text-center text-[13px] text-muted">No contacts match the current filters.</li>
          ) : null}
        </ul>
      </Card>

      {/* Create / edit dialog */}
      <ContactDialog
        open={dialogOpen}
        onClose={() => setDialogOpen(false)}
        contact={editing}
        onSaved={() => {
          setDialogOpen(false);
          void dispatch(fetchContacts({ q: filters.q, tag: filters.tag }));
        }}
      />

      {/* Delete confirmation */}
      <ConfirmDialog
        open={Boolean(deleting)}
        onClose={() => setDeleting(null)}
        onConfirm={confirmDelete}
        title="Delete contact"
        description={`Delete ${deleting?.name ?? "this contact"}? This can't be undone.`}
      />

      {/* Contact detail slide-over */}
      <SlideOver
        open={Boolean(detail)}
        onClose={() => dispatch(clearContactDetail())}
        title={detail?.contact.name ?? "Contact"}
        subtitle="Contact profile"
      >
        {detail ? (
          <div className="space-y-4">
            <div className="space-y-1.5 text-[13px]">
              <p>
                <span className="font-semibold">Role: </span>
                {detail.contact.role || "—"}
              </p>
              <p>
                <span className="font-semibold">Company: </span>
                {detail.contact.company || "—"}
              </p>
              <p>
                <span className="font-semibold">Email: </span>
                {detail.contact.email}
              </p>
              <p>
                <span className="font-semibold">Phone: </span>
                {detail.contact.phone || "—"}
              </p>
              <p>
                <span className="font-semibold">Location: </span>
                {detail.contact.location || "—"}
              </p>
              <p>
                <span className="font-semibold">Owner: </span>
                {ownerName(detail.contact.ownerId)}
              </p>
            </div>

            {detail.tasks.length > 0 ? (
              <div>
                <h4 className="mb-1 text-[11px] font-bold uppercase tracking-[0.12em] text-muted">Follow-ups</h4>
                <ul className="divide-y divide-line/70">
                  {detail.tasks.map((task) => (
                    <li key={task.id} className="flex items-center gap-2.5 py-2">
                      <button
                        type="button"
                        onClick={() => void dispatch(toggleContactTask({ id: task.id, completed: !task.completed }))}
                        aria-label={task.completed ? `Reopen follow-up "${task.title}"` : `Complete follow-up "${task.title}"`}
                        className="grid h-5 w-5 shrink-0 place-items-center rounded-full border-2 border-line-strong text-transparent transition-all hover:border-mint hover:bg-mint hover:text-white"
                      >
                        {task.completed ? <Check className="h-3 w-3" strokeWidth={3} /> : null}
                      </button>
                      <div className="min-w-0 flex-1">
                        <p className="truncate text-[12.5px] font-semibold text-ink">{task.title}</p>
                        <p className="truncate text-[11px] text-muted">{formatRelative(task.dueDate)}</p>
                      </div>
                      <TaskTypeTile type={task.type} className="h-8 w-8 rounded-[10px]" />
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}
          </div>
        ) : null}
      </SlideOver>
    </div>
  );
}
