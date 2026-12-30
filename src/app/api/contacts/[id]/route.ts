import { NextResponse, type NextRequest } from "next/server";
import {
  asOptionalString,
  badRequest,
  getRequestUser,
  isValidEmail,
  notFound,
  readJson,
  unauthorized,
} from "@/lib/api";
import { enrichActivities } from "@/lib/stats";
import { getDb } from "@/lib/store";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
  const user = await getRequestUser(req);
  if (!user) return unauthorized();

  const { id } = await params;
  const db = getDb();
  const contact = db.contacts.find((c) => c.id === id);
  if (!contact) return notFound("Contact not found.");

  const deals = db.deals
    .filter((d) => d.contactId === id)
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());
  const tasks = db.tasks
    .filter((t) => t.relatedContactId === id)
    .sort((a, b) => new Date(a.dueDate).getTime() - new Date(b.dueDate).getTime());
  const activity = enrichActivities(db).filter(
    (a) => a.contactId === id || a.entityId === id,
  );

  return NextResponse.json({ contact, deals, tasks, activity });
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const user = await getRequestUser(req);
  if (!user) return unauthorized();

  const { id } = await params;
  const db = getDb();
  const contact = db.contacts.find((c) => c.id === id);
  if (!contact) return notFound("Contact not found.");

  const body = await readJson(req);
  if (!body) return badRequest("Invalid request body.");

  const fields: Record<string, string> = {};
  const updates: Partial<typeof contact> = {};

  if (body.name !== undefined) {
    const name = asOptionalString(body.name) ?? "";
    if (name.length < 2 || name.length > 80) fields.name = "Name must be between 2 and 80 characters.";
    else updates.name = name;
  }
  if (body.email !== undefined) {
    const email = (asOptionalString(body.email) ?? "").toLowerCase();
    if (!isValidEmail(email)) fields.email = "Enter a valid email address.";
    else updates.email = email;
  }
  if (body.role !== undefined) updates.role = asOptionalString(body.role) ?? "";
  if (body.company !== undefined) updates.company = asOptionalString(body.company) ?? "";
  if (body.phone !== undefined) updates.phone = asOptionalString(body.phone) ?? "";
  if (body.location !== undefined) updates.location = asOptionalString(body.location) ?? "";
  if (body.notes !== undefined) {
    const notes = asOptionalString(body.notes) ?? "";
    if (notes.length > 2000) fields.notes = "Notes must be under 2000 characters.";
    else updates.notes = notes;
  }
  if (body.tags !== undefined) {
    const raw = body.tags;
    let parts: string[] | null = null;
    if (Array.isArray(raw) && raw.every((t) => typeof t === "string")) {
      parts = raw as string[];
    } else if (typeof raw === "string") {
      parts = raw.split(",");
    }
    if (!parts) {
      fields.tags = "Tags must be short comma-separated labels.";
    } else {
      const clean = Array.from(new Set(parts.map((t) => t.trim()).filter(Boolean)));
      if (clean.some((t) => t.length > 24)) fields.tags = "Each tag must be under 24 characters.";
      else updates.tags = clean.slice(0, 10);
    }
  }
  if (body.ownerId !== undefined) {
    const ownerId = asOptionalString(body.ownerId) ?? "";
    if (!db.users.some((u) => u.id === ownerId)) fields.ownerId = "Choose a valid owner.";
    else updates.ownerId = ownerId;
  }

  if (Object.keys(fields).length) return badRequest("Please fix the highlighted fields.", fields);
  if (Object.keys(updates).length === 0) return badRequest("No changes were provided.");

  Object.assign(contact, updates);
  return NextResponse.json({ contact });
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const user = await getRequestUser(req);
  if (!user) return unauthorized();

  const { id } = await params;
  const db = getDb();
  const index = db.contacts.findIndex((c) => c.id === id);
  if (index === -1) return notFound("Contact not found.");

  db.contacts.splice(index, 1);
  // Keep deals and tasks, but detach the deleted contact.
  for (const deal of db.deals) if (deal.contactId === id) deal.contactId = null;
  for (const task of db.tasks) if (task.relatedContactId === id) task.relatedContactId = null;

  return NextResponse.json({ ok: true, id });
}
