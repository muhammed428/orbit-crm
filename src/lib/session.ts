import { cookies } from "next/headers";
import { SESSION_COOKIE, verifySessionToken } from "@/lib/auth";
import { getDb, toSafeUser } from "@/lib/store";
import type { SafeUser } from "@/lib/types";

/** Server-side helper for layouts, pages and route handlers. */
export async function getSessionUser(): Promise<SafeUser | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  const payload = await verifySessionToken(token);
  if (!payload) return null;
  const user = getDb().users.find((u) => u.id === payload.userId);
  return user ? toSafeUser(user) : null;
}
