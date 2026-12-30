import { NextResponse, type NextRequest } from "next/server";
import {
  asOptionalString,
  asString,
  badRequest,
  getRequestUser,
  isValidEmail,
  readJson,
  unauthorized,
} from "@/lib/api";
import { getDb, logActivity, newId } from "@/lib/store";
import type { Contact } from "@/lib/types";

export const dynamic = "force-dynamic";

function parseTags(value: unknown): string[] | null {
  let parts: string[];
  if (Array.isArray(value)) {
    if (!value.every((item) => typeof item === "string")) return null;
    parts = value as string[];
  } else if (typeof value === "string") {
    parts = value.split(",");
  } else {
    return null;
  }
  const clean = parts.map((tag) => tag.trim()).filter(Boolean);
  if (clean.some((tag) => tag.length > 24)) return null;
  return Array.from(new Set(clean.map((tag) => tag))).slice(0, 10);
}

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return unauthorized();

  const db = getDb();
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();
  const tag = (req.nextUrl.searchParams.get("tag") ?? "").trim().toLowerCase();

  const allTags = Array.from(new Set(db.contacts.flatMap((c) => c.tags))).sort((a, b) => a.localeCompare(b));

  const contacts = db.contacts
    .filter((c) => {
      if (q) {
        const haystack = [c.name, c.role, c.company, c.email, c.phone, c.location, ...c.tags]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(q)) return false;
      }
      if (tag && !c.tags.some((t) => t.toLowerCase() === tag)) return false;
      return true;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return NextResponse.json({ contacts, tags: allTags, total: contacts.length });
}

export async function POST(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return unauthorized();

  const body = await readJson(req);
  if (!body) return badRequest("Invalid request body.");

  const db = getDb();
  const fields: Record<string, string> = {};

  const name = asString(body.name);
  const role = asString(body.role);
  const company = asString(body.company);
  const email = asString(body.email).toLowerCase();
  const phone = asOptionalString(body.phone) ?? "";
  const location = asOptionalString(body.location) ?? "";
  const notes = asOptionalString(body.notes) ?? "";
  const ownerId = asOptionalString(body.ownerId) || user.id;
  const tags = body.tags === undefined ? [] : parseTags(body.tags);

  if (name.length < 2) fields.name = "Name must be at least 2 characters.";
  if (name.length > 80) fields.name = "Name is too long.";
  if (!email) fields.email = "Email is required.";
  else if (!isValidEmail(email)) fields.email = "Enter a valid email address.";
  if (tags === null) fields.tags = "Tags must be short comma-separated labels.";
  if (!db.users.some((u) => u.id === ownerId)) fields.ownerId = "Choose a valid owner.";
  if (notes.length > 2000) fields.notes = "Notes must be under 2000 characters.";
  if (Object.keys(fields).length) return badRequest("Please fix the highlighted fields.", fields);

  const contact: Contact = {
    id: newId("c"),
    name,
    role,
    company,
    email,
    phone,
    location,
    tags: tags ?? [],
    ownerId,
    createdAt: new Date().toISOString(),
    notes,
  };

  db.contacts.unshift(contact);
  logActivity(db, {
    type: "contact_created",
    message: `Added ${contact.name}${contact.company ? ` (${contact.company})` : ""} to contacts`,
    entityType: "contact",
    entityId: contact.id,
    contactId: contact.id,
    actorId: user.id,
  });

  return NextResponse.json({ contact }, { status: 201 });
}
