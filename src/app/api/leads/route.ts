import { NextResponse, type NextRequest } from "next/server";
import {
  asNumber,
  asOptionalString,
  asString,
  badRequest,
  getRequestUser,
  isValidEmail,
  oneOf,
  readJson,
  unauthorized,
} from "@/lib/api";
import { getDb, logActivity, newId } from "@/lib/store";
import { LEAD_SOURCES, LEAD_STATUSES, type Lead, type LeadStatus } from "@/lib/types";

export const dynamic = "force-dynamic";

const STATUS_COUNT_KEY: Record<LeadStatus, "new" | "contacted" | "qualified" | "unqualified"> = {
  New: "new",
  Contacted: "contacted",
  Qualified: "qualified",
  Unqualified: "unqualified",
};

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return unauthorized();

  const db = getDb();
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();
  const source = req.nextUrl.searchParams.get("source") ?? "";
  const status = req.nextUrl.searchParams.get("status") ?? "";

  const base = db.leads
    .filter((lead) => {
      if (q) {
        const haystack = [lead.name, lead.company, lead.email, lead.phone, lead.notes].join(" ").toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (source && lead.source !== source) return false;
      return true;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  const counts = { all: base.length, new: 0, contacted: 0, qualified: 0, unqualified: 0 };
  for (const lead of base) counts[STATUS_COUNT_KEY[lead.status]] += 1;

  const leads = status && oneOf(status, LEAD_STATUSES) ? base.filter((l) => l.status === status) : base;
  return NextResponse.json({ leads, counts });
}

export async function POST(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return unauthorized();

  const body = await readJson(req);
  if (!body) return badRequest("Invalid request body.");

  const db = getDb();
  const fields: Record<string, string> = {};

  const name = asString(body.name);
  const company = asString(body.company);
  const email = asString(body.email).toLowerCase();
  const phone = asOptionalString(body.phone) ?? "";
  const source = asString(body.source, "Website");
  const status = asString(body.status, "New");
  const score = asNumber(body.score) ?? 50;
  const value = asNumber(body.value) ?? 0;
  const ownerId = asOptionalString(body.ownerId) || user.id;
  const notes = asOptionalString(body.notes) ?? "";

  if (name.length < 2) fields.name = "Name must be at least 2 characters.";
  if (name.length > 80) fields.name = "Name is too long.";
  if (company.length > 80) fields.company = "Company name is too long.";
  if (!email) fields.email = "Email is required.";
  else if (!isValidEmail(email)) fields.email = "Enter a valid email address.";
  if (!oneOf(source, LEAD_SOURCES)) fields.source = "Choose a valid lead source.";
  if (!oneOf(status, LEAD_STATUSES)) fields.status = "Choose a valid status.";
  if (!Number.isFinite(score) || score < 0 || score > 100) fields.score = "Score must be between 0 and 100.";
  if (!Number.isFinite(value) || value < 0) fields.value = "Value must be zero or more.";
  if (!db.users.some((u) => u.id === ownerId)) fields.ownerId = "Choose a valid owner.";
  if (notes.length > 2000) fields.notes = "Notes must be under 2000 characters.";
  if (Object.keys(fields).length) return badRequest("Please fix the highlighted fields.", fields);

  const lead: Lead = {
    id: newId("l"),
    name,
    company,
    email,
    phone,
    source: source as Lead["source"],
    status: status as Lead["status"],
    score: Math.round(score),
    value: Math.max(0, Math.round(value)),
    ownerId,
    createdAt: new Date().toISOString(),
    notes,
  };

  db.leads.unshift(lead);
  logActivity(db, {
    type: "lead_created",
    message: `${lead.name}${lead.company ? ` from ${lead.company}` : ""} came in via ${lead.source}`,
    entityType: "lead",
    entityId: lead.id,
    actorId: user.id,
  });

  return NextResponse.json({ lead }, { status: 201 });
}
