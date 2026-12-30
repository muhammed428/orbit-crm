import { NextResponse, type NextRequest } from "next/server";
import {
  asOptionalString,
  asString,
  badRequest,
  getRequestUser,
  isValidISODate,
  oneOf,
  readJson,
  unauthorized,
} from "@/lib/api";
import { filterTasks, taskCounts } from "@/lib/stats";
import { getDb, logActivity, newId } from "@/lib/store";
import { TASK_TYPES, type Task, type TaskFilter } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return unauthorized();

  const db = getDb();
  const filterParam = req.nextUrl.searchParams.get("filter") ?? "all";
  if (!oneOf(filterParam, ["all", "today", "overdue", "upcoming", "completed"] as const)) {
    return badRequest("Unknown task filter.");
  }
  const filter: TaskFilter = filterParam;
  const contactId = req.nextUrl.searchParams.get("contactId");
  const dealId = req.nextUrl.searchParams.get("dealId");

  const base = db.tasks.filter((task) => {
    if (contactId && task.relatedContactId !== contactId) return false;
    if (dealId && task.relatedDealId !== dealId) return false;
    return true;
  });

  return NextResponse.json({
    tasks: filterTasks(base, filter),
    counts: taskCounts(db.tasks),
  });
}

export async function POST(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return unauthorized();

  const body = await readJson(req);
  if (!body) return badRequest("Invalid request body.");

  const db = getDb();
  const fields: Record<string, string> = {};

  const title = asString(body.title);
  const type = asString(body.type, "Call");
  const dueDate = asString(body.dueDate);
  const relatedContactId = asOptionalString(body.relatedContactId) || null;
  const relatedDealId = asOptionalString(body.relatedDealId) || null;
  const ownerId = asOptionalString(body.ownerId) || user.id;

  if (title.length < 2) fields.title = "Title must be at least 2 characters.";
  if (title.length > 140) fields.title = "Title must be under 140 characters.";
  if (!oneOf(type, TASK_TYPES)) fields.type = "Choose a valid task type.";
  if (!dueDate || !isValidISODate(dueDate)) fields.dueDate = "Choose a valid due date and time.";
  if (relatedContactId && !db.contacts.some((c) => c.id === relatedContactId)) {
    fields.relatedContactId = "Choose a valid contact.";
  }
  if (relatedDealId && !db.deals.some((d) => d.id === relatedDealId)) {
    fields.relatedDealId = "Choose a valid deal.";
  }
  if (!db.users.some((u) => u.id === ownerId)) fields.ownerId = "Choose a valid owner.";
  if (Object.keys(fields).length) return badRequest("Please fix the highlighted fields.", fields);

  const nowIso = new Date().toISOString();
  const task: Task = {
    id: newId("t"),
    title,
    type: type as Task["type"],
    dueDate: new Date(dueDate).toISOString(),
    relatedContactId,
    relatedDealId,
    ownerId,
    completed: false,
    createdAt: nowIso,
  };

  db.tasks.unshift(task);
  logActivity(db, {
    type: "task_created",
    message: `Scheduled ${task.type.toLowerCase()}: ${task.title}`,
    entityType: "task",
    entityId: task.id,
    contactId: task.relatedContactId,
    dealId: task.relatedDealId,
    actorId: user.id,
    createdAt: nowIso,
  });

  return NextResponse.json({ task, counts: taskCounts(db.tasks) }, { status: 201 });
}
