import { NextResponse, type NextRequest } from "next/server";
import {
  asNumber,
  asOptionalString,
  badRequest,
  getRequestUser,
  isValidEmail,
  notFound,
  oneOf,
  readJson,
  unauthorized,
} from "@/lib/api";
import { addDays, toDateInputValue } from "@/lib/dates";
import { getDb, logActivity, newId } from "@/lib/store";
import { LEAD_SOURCES, LEAD_STATUSES } from "@/lib/types";
import type { Contact, Deal, Lead } from "@/lib/types";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function GET(req: NextRequest, { params }: Ctx) {
  const user = await getRequestUser(req);
  if (!user) return unauthorized();
  const { id } = await params;
  const lead = getDb().leads.find((l) => l.id === id);
  if (!lead) return notFound("Lead not found.");
  return NextResponse.json({ lead });
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const user = await getRequestUser(req);
  if (!user) return unauthorized();

  const { id } = await params;
  const db = getDb();
  const lead = db.leads.find((l) => l.id === id);
  if (!lead) return notFound("Lead not found.");

  const body = await readJson(req);
  if (!body) return badRequest("Invalid request body.");

  // ---- Convert lead -> contact + deal ----
  if (body.convert === true) {
    if (lead.convertedDealId && db.deals.some((d) => d.id === lead.convertedDealId)) {
      return NextResponse.json(
        { error: "This lead has already been converted into a deal." },
        { status: 409 },
      );
    }

    const now = new Date();
    const nowIso = now.toISOString();

    const contact: Contact = {
      id: newId("c"),
      name: lead.name,
      role: "Primary contact",
      company: lead.company,
      email: lead.email,
      phone: lead.phone,
      location: "",
      tags: Array.from(new Set(["Lead", lead.source])),
      ownerId: lead.ownerId,
      createdAt: nowIso,
      notes: lead.notes ? `Converted from lead. ${lead.notes}` : "Converted from an inbound lead.",
    };

    const deal: Deal = {
      id: newId("d"),
      title: `${lead.company || lead.name} — Growth Opportunity`,
      company: lead.company || lead.name,
      contactId: contact.id,
      value: lead.value || 100000,
      stage: "New",
      probability: 15,
      expectedCloseDate: toDateInputValue(addDays(now, 30)),
      ownerId: lead.ownerId,
      createdAt: nowIso,
      leadId: lead.id,
    };

    db.contacts.unshift(contact);
    db.deals.unshift(deal);
    lead.status = "Qualified";
    lead.convertedAt = nowIso;
    lead.convertedContactId = contact.id;
    lead.convertedDealId = deal.id;

    logActivity(db, {
      type: "lead_converted",
      message: `Converted ${lead.name}${lead.company ? ` (${lead.company})` : ""} into a deal and contact`,
      entityType: "lead",
      entityId: lead.id,
      contactId: contact.id,
      dealId: deal.id,
      actorId: user.id,
    });

    return NextResponse.json({ lead, contact, deal });
  }

  // ---- Regular update ----
  const fields: Record<string, string> = {};
  const updates: Partial<Lead> = {};

  if (body.name !== undefined) {
    const name = asOptionalString(body.name) ?? "";
    if (name.length < 2 || name.length > 80) fields.name = "Name must be between 2 and 80 characters.";
    else updates.name = name;
  }
  if (body.company !== undefined) updates.company = asOptionalString(body.company) ?? "";
  if (body.email !== undefined) {
    const email = (asOptionalString(body.email) ?? "").toLowerCase();
    if (!isValidEmail(email)) fields.email = "Enter a valid email address.";
    else updates.email = email;
  }
  if (body.phone !== undefined) updates.phone = asOptionalString(body.phone) ?? "";
  if (body.source !== undefined) {
    if (!oneOf(body.source, LEAD_SOURCES)) fields.source = "Choose a valid lead source.";
    else updates.source = body.source;
  }
  if (body.status !== undefined) {
    if (!oneOf(body.status, LEAD_STATUSES)) fields.status = "Choose a valid status.";
    else updates.status = body.status;
  }
  if (body.score !== undefined) {
    const score = asNumber(body.score);
    if (score === undefined || score < 0 || score > 100) fields.score = "Score must be between 0 and 100.";
    else updates.score = Math.round(score);
  }
  if (body.value !== undefined) {
    const value = asNumber(body.value);
    if (value === undefined || value < 0) fields.value = "Value must be zero or more.";
    else updates.value = Math.round(value);
  }
  if (body.ownerId !== undefined) {
    const ownerId = asOptionalString(body.ownerId) ?? "";
    if (!db.users.some((u) => u.id === ownerId)) fields.ownerId = "Choose a valid owner.";
    else updates.ownerId = ownerId;
  }
  if (body.notes !== undefined) {
    const notes = asOptionalString(body.notes) ?? "";
    if (notes.length > 2000) fields.notes = "Notes must be under 2000 characters.";
    else updates.notes = notes;
  }

  if (Object.keys(fields).length) return badRequest("Please fix the highlighted fields.", fields);
  if (Object.keys(updates).length === 0) return badRequest("No changes were provided.");

  Object.assign(lead, updates);
  return NextResponse.json({ lead });
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const user = await getRequestUser(req);
  if (!user) return unauthorized();

  const { id } = await params;
  const db = getDb();
  const index = db.leads.findIndex((l) => l.id === id);
  if (index === -1) return notFound("Lead not found.");

  db.leads.splice(index, 1);
  return NextResponse.json({ ok: true, id });
}
