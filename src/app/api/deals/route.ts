import { NextResponse, type NextRequest } from "next/server";
import {
  asNumber,
  asOptionalString,
  asString,
  badRequest,
  getRequestUser,
  isValidDateOnly,
  oneOf,
  readJson,
  unauthorized,
} from "@/lib/api";
import { addDays, toDateInputValue } from "@/lib/dates";
import { getDb, logActivity, newId } from "@/lib/store";
import { DEAL_STAGES, STAGE_PROBABILITY, type Deal } from "@/lib/types";

export const dynamic = "force-dynamic";

function compactINR(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return unauthorized();

  const db = getDb();
  const q = (req.nextUrl.searchParams.get("q") ?? "").trim().toLowerCase();
  const stage = req.nextUrl.searchParams.get("stage") ?? "";
  const contactId = req.nextUrl.searchParams.get("contactId") ?? "";

  const deals = db.deals
    .filter((d) => {
      if (q && !`${d.title} ${d.company}`.toLowerCase().includes(q)) return false;
      if (stage && d.stage !== stage) return false;
      if (contactId && d.contactId !== contactId) return false;
      return true;
    })
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

  return NextResponse.json({ deals });
}

export async function POST(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return unauthorized();

  const body = await readJson(req);
  if (!body) return badRequest("Invalid request body.");

  const db = getDb();
  const fields: Record<string, string> = {};

  const title = asString(body.title);
  const company = asString(body.company);
  const contactIdRaw = asOptionalString(body.contactId);
  const contactId = contactIdRaw ? contactIdRaw : null;
  const value = asNumber(body.value);
  const stage = asString(body.stage, "New");
  const probabilityRaw = asNumber(body.probability);
  const expectedCloseDate = asString(body.expectedCloseDate, toDateInputValue(addDays(new Date(), 30)));
  const ownerId = asOptionalString(body.ownerId) || user.id;
  const lostReason = asOptionalString(body.lostReason) ?? "";

  if (title.length < 2) fields.title = "Deal title must be at least 2 characters.";
  if (title.length > 120) fields.title = "Deal title is too long.";
  if (!company) fields.company = "Company is required.";
  if (company.length > 80) fields.company = "Company name is too long.";
  if (contactId && !db.contacts.some((c) => c.id === contactId)) fields.contactId = "Choose a valid contact.";
  if (value === undefined || value <= 0) fields.value = "Deal value must be greater than zero.";
  else if (value > 1_000_000_000_000) fields.value = "Deal value is too large.";
  if (!oneOf(stage, DEAL_STAGES)) fields.stage = "Choose a valid stage.";
  if (body.probability !== undefined && (probabilityRaw === undefined || probabilityRaw < 0 || probabilityRaw > 100)) {
    fields.probability = "Probability must be between 0 and 100.";
  }
  if (!isValidDateOnly(expectedCloseDate)) fields.expectedCloseDate = "Choose a valid close date.";
  if (!db.users.some((u) => u.id === ownerId)) fields.ownerId = "Choose a valid owner.";
  if (lostReason.length > 500) fields.lostReason = "Lost reason must be under 500 characters.";
  if (Object.keys(fields).length) return badRequest("Please fix the highlighted fields.", fields);

  const validStage = stage as Deal["stage"];
  const nowIso = new Date().toISOString();
  const deal: Deal = {
    id: newId("d"),
    title,
    company,
    contactId,
    value: Math.round(value as number),
    stage: validStage,
    probability:
      validStage === "Won"
        ? 100
        : validStage === "Lost"
          ? 0
          : Math.round(probabilityRaw ?? STAGE_PROBABILITY[validStage]),
    expectedCloseDate,
    ownerId,
    createdAt: nowIso,
  };
  if (validStage === "Won" || validStage === "Lost") deal.closedAt = nowIso;
  if (validStage === "Lost" && lostReason) deal.lostReason = lostReason;

  db.deals.unshift(deal);
  logActivity(db, {
    type: "deal_created",
    message: `Created deal "${deal.title}" worth ${compactINR(deal.value)}`,
    entityType: "deal",
    entityId: deal.id,
    contactId: deal.contactId,
    dealId: deal.id,
    actorId: user.id,
  });

  return NextResponse.json({ deal }, { status: 201 });
}
