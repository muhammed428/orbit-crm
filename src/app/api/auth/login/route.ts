import { NextResponse, type NextRequest } from "next/server";
import { createSessionToken, SESSION_COOKIE, SESSION_MAX_AGE } from "@/lib/auth";
import { asString, badRequest, isValidEmail, readJson } from "@/lib/api";
import { getDb, toSafeUser } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
  const body = await readJson(req);
  if (!body) return badRequest("Invalid request body.");

  const email = asString(body.email).toLowerCase();
  const password = asString(body.password);
  const fields: Record<string, string> = {};
  if (!email) fields.email = "Email is required.";
  else if (!isValidEmail(email)) fields.email = "Enter a valid email address.";
  if (!password) fields.password = "Password is required.";
  if (Object.keys(fields).length) return badRequest("Please fix the highlighted fields.", fields);

  const db = getDb();
  const user = db.users.find((u) => u.email.toLowerCase() === email);
  if (!user || user.password !== password) {
    return NextResponse.json({ error: "Incorrect email or password. Try a demo account below." }, { status: 401 });
  }

  const token = await createSessionToken({
    userId: user.id,
    role: user.role,
    exp: Math.floor(Date.now() / 1000) + SESSION_MAX_AGE,
  });

  const res = NextResponse.json({ user: toSafeUser(user) });
  res.cookies.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.COOKIE_SECURE === "true",
    path: "/",
    maxAge: SESSION_MAX_AGE,
  });
  return res;
}
