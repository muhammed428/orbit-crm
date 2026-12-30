import { NextResponse, type NextRequest } from "next/server";
import {
  asOptionalString,
  badRequest,
  getRequestUser,
  isValidISODate,
  notFound,
  oneOf,
  readJson,
  unauthorized,
} from "@/lib/api";
import { taskCounts } from "@/lib/stats";
import { getDb, logActivity } from "@/lib/store";
import { TASK_TYPES, type Task } from "@/lib/types";

export const dynamic = "force-dynamic";

type Ctx = { params: Promise<{ id: string }> };

export async function PATCH(req: NextRequest, { params }: Ctx) {
  const user = await getRequestUser(req);
  if (!user) return unauthorized();

  const { id } = await params;
  const db = getDb();
  const task = db.tasks.find((t) => t.id === id);
  if (!task) return notFound("Task not found.");

  const body = await readJson(req);
  if (!body) return badRequest("Invalid request body.");

  const fields: Record<string, string> = {};
  const updates: Partial<Task> = {};

  if (body.title !== undefined) {
    const title = asOptionalString(body.title) ?? "";
    if (title.length < 2 || title.length > 140) fields.title = "Title must be between 2 and 140 characters.";
    else updates.title = title;
  }
  if (body.type !== undefined) {
    if (!oneOf(body.type, TASK_TYPES)) fields.type = "Choose a valid task type.";
    else updates.type = body.type;
  }
  if (body.dueDate !== undefined) {
    const dueDate = asOptionalString(body.dueDate) ?? "";
    if (!isValidISODate(dueDate)) fields.dueDate = "Choose a valid due date and time.";
    else updates.dueDate = new Date(dueDate).toISOString();
  }
  if (body.relatedContactId !== undefined) {
    const contactId = body.relatedContactId === null ? null : (asOptionalString(body.relatedContactId) || null);
    if (contactId && !db.contacts.some((c) => c.id === contactId)) fields.relatedContactId = "Choose a valid contact.";
    else updates.relatedContactId = contactId;
  }
  if (body.relatedDealId !== undefined) {
    const dealId = body.relatedDealId === null ? null : (asOptionalString(body.relatedDealId) || null);
    if (dealId && !db.deals.some((d) => d.id === dealId)) fields.relatedDealId = "Choose a valid deal.";
    else updates.relatedDealId = dealId;
  }
  if (body.ownerId !== undefined) {
    const ownerId = asOptionalString(body.ownerId) ?? "";
    if (!db.users.some((u) => u.id === ownerId)) fields.ownerId = "Choose a valid owner.";
    else updates.ownerId = ownerId;
  }
  if (body.completed !== undefined) {
    if (typeof body.completed !== "boolean") fields.completed = "Completed must be true or false.";
    else updates.completed = body.completed;
  }

  if (Object.keys(fields).length) return badRequest("Please fix the highlighted fields.", fields);
  if (Object.keys(updates).length === 0) return badRequest("No changes were provided.");

  const wasCompleted = task.completed;
  Object.assign(task, updates);

  if (updates.completed === true && !wasCompleted) {
    const nowIso = new Date().toISOString();
    task.completedAt = nowIso;
    logActivity(db, {
      type: "task_completed",
      message: `Completed: ${task.title}`,
      entityType: "task",
      entityId: task.id,
      contactId: task.relatedContactId,
      dealId: task.relatedDealId,
      actorId: user.id,
      createdAt: nowIso,
    });
  } else if (updates.completed === false) {
    delete task.completedAt;
  }

  return NextResponse.json({ task, counts: taskCounts(db.tasks) });
}

export async function DELETE(req: NextRequest, { params }: Ctx) {
  const user = await getRequestUser(req);
  if (!user) return unauthorized();

  const { id } = await params;
  const db = getDb();
  const index = db.tasks.findIndex((t) => t.id === id);
  if (index === -1) return notFound("Task not found.");

  db.tasks.splice(index, 1);
  return NextResponse.json({ ok: true, id, counts: taskCounts(db.tasks) });
}
