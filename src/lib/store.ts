import { randomUUID } from "node:crypto";
import { createSeedData } from "@/data/seed";
import type { Activity, Database, SafeUser, User } from "@/lib/types";

/**
 * In-memory demo database.
 *
 * Cached on `globalThis` so every route handler in the same server process
 * shares one consistent dataset (and Next.js dev hot-reloads keep it alive).
 * The data is seeded lazily from `src/data/seed.ts`.
 *
 * NOTE: Serverless/edge deployments freeze or recycle instances, so mutations
 * reset to the seed on a cold start. Swap this module for a real database
 * client (Postgres, Prisma, Mongo...) for production use.
 */
const globalForDb = globalThis as typeof globalThis & {
  __orbitCrmDb?: Database;
};

export function getDb(): Database {
  if (!globalForDb.__orbitCrmDb) {
    globalForDb.__orbitCrmDb = createSeedData();
  }
  return globalForDb.__orbitCrmDb;
}

export function newId(prefix: string): string {
  return `${prefix}_${randomUUID().replace(/-/g, "").slice(0, 10)}`;
}

export function toSafeUser(user: User): SafeUser {
  return {
    id: user.id,
    name: user.name,
    email: user.email,
    role: user.role,
    title: user.title,
  };
}

export function actorName(db: Database, userId: string): string {
  return db.users.find((u) => u.id === userId)?.name ?? "Orbit team";
}

type ActivityInput = Omit<Activity, "id" | "createdAt"> & { createdAt?: string };

export function logActivity(db: Database, input: ActivityInput): Activity {
  const entry: Activity = {
    ...input,
    id: newId("a"),
    createdAt: input.createdAt ?? new Date().toISOString(),
  };
  db.activities.unshift(entry);
  if (db.activities.length > 250) db.activities.length = 250;
  return entry;
}
