import { NextResponse, type NextRequest } from "next/server";
import {
  asNumber,
  asOptionalString,
  badRequest,
  getRequestUser,
  isValidDateOnly,
  notFound,
  oneOf,
  readJson,
  unauthorized,
} from "@/lib/api";
import { getDb, logActivity } from "@/lib/store";
import { DEAL_STAGES, STAGE_PROBABILITY, type ActivityType, type Deal } from "@/lib/types";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

function compactINR(value: number): string {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    notation: "compact",
    maximumFractionDigits: 2,
  }).format(value);
}

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const user = await getRequestUser(req);
  if (!user) return unauthorized();

  const { id } = await params;
  const db = getDb();
  const deal = db.deals.find((d) => d.id === id);
  if (!deal) return notFound("Deal not found.");

  const body = await readJson(req);
  if (!body) return badRequest("Invalid request body.");

  const fields: Record<string, string> = {};
  const updates: Partial<Deal> = {};
  let stageChange: { from: Deal["stage"]; to: Deal["stage"] } | null = null;
  let explicitProbability: number | undefined;

  if (body.title !== undefined) {
    const title = asOptionalString(body.title) ?? "";
    if (title.length < 2 || title.length > 120) fields.title = "Title must be between 2 and 120 characters.";
    else updates.title = title;
  }
  if (body.company !== undefined) {
    const company = asOptionalString(body.company) ?? "";
    if (!company) fields.company = "Company is required.";
    else updates.company = company;
  }
  if (body.contactId !== undefined) {
    const contactId = body.contactId === null ? null : (asOptionalString(body.contactId) || null);
    if (contactId && !db.contacts.some((c) => c.id === contactId)) fields.contactId = "Choose a valid contact.";
    else updates.contactId = contactId;
  }
  if (body.value !== undefined) {
    const value = asNumber(body.value);
    if (value === undefined || value <= 0) fields.value = "Deal value must be greater than zero.";
    else updates.value = Math.round(value);
  }
  if (body.expectedCloseDate !== undefined) {
    const date = asOptionalString(body.expectedCloseDate) ?? "";
    if (!isValidDateOnly(date)) fields.expectedCloseDate = "Choose a valid close date.";
    else updates.expectedCloseDate = date;
  }
  if (body.ownerId !== undefined) {
    const ownerId = asOptionalString(body.ownerId) ?? "";
    if (!db.users.some((u) => u.id === ownerId)) fields.ownerId = "Choose a valid owner.";
    else updates.ownerId = ownerId;
  }
  if (body.lostReason !== undefined) {
    const reason = asOptionalString(body.lostReason) ?? "";
    if (reason.length > 500) fields.lostReason = "Lost reason must be under 500 characters.";
    else updates.lostReason = reason;
  }
  if (body.probability !== undefined) {
    const probability = asNumber(body.probability);
    if (probability === undefined || probability < 0 || probability > 100) {
      fields.probability = "Probability must be between 0 and 100.";
    } else {
      explicitProbability = Math.round(probability);
    }
  }
  if (body.stage !== undefined) {
    if (!oneOf(body.stage, DEAL_STAGES)) {
      fields.stage = "Choose a valid stage.";
    } else {
      if (body.stage !== deal.stage) stageChange = { from: deal.stage, to: body.stage };
      updates.stage = body.stage;
    }
  }

  if (Object.keys(fields).length) return badRequest("Please fix the highlighted fields.", fields);
  if (Object.keys(updates).length === 0 && explicitProbability === undefined) {
    return badRequest("No changes were provided.");
  }

  const nowIso = new Date().toISOString();
  const nextStage = updates.stage ?? deal.stage;

  Object.assign(deal, updates);

  if (stageChange) {
    if (stageChange.to === "Won") {
      deal.probability = 100;
      deal.closedAt = nowIso;
      delete deal.lostReason;
    } else if (stageChange.to === "Lost") {
      deal.probability = 0;
      deal.closedAt = nowIso;
      if (updates.lostReason !== undefined) deal.lostReason = updates.lostReason;
    } else {
      // Re-opened or advanced to an open stage: restore a sensible default unless overridden.
      deal.probability = explicitProbability ?? STAGE_PROBABILITY[stageChange.to];
      delete deal.closedAt;
      delete deal.lostReason;
    }

    const type: ActivityType =
      stageChange.to === "Won" ? "deal_won" : stageChange.to === "Lost" ? "deal_lost" : "stage_changed";
    const message =
      stageChange.to === "Won"
        ? `Won ${deal.title} worth ${compactINR(deal.value)}`
        : stageChange.to === "Lost"
          ? `Marked ${deal.title} as Lost`
          : `Moved ${deal.title} to ${stageChange.to}`;

    logActivity(db, {
      type,
      message,
      entityType: "deal",
      entityId: deal.id,
      contactId: deal.contactId,
      dealId: deal.id,
      actorId: user.id,
      createdAt: nowIso,
    });
  } else if (explicitProbability !== undefined) {
    if (nextStage === "Won") deal.probability = 100;
    else if (nextStage === "Lost") deal.probability = 0;
    else deal.probability = explicitProbability;
  }

  return NextResponse.json({ deal });
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const user = await getRequestUser(req);
  if (!user) return unauthorized();

  const { id } = await params;
  const db = getDb();
  const index = db.deals.findIndex((d) => d.id === id);
  if (index === -1) return notFound("Deal not found.");

  db.deals.splice(index, 1);
  for (const task of db.tasks) if (task.relatedDealId === id) task.relatedDealId = null;
  return NextResponse.json({ ok: true, id });
}
