import { NextResponse, type NextRequest } from "next/server";
import { getRequestUser, unauthorized } from "@/lib/api";
import { computeStats } from "@/lib/stats";
import { getDb } from "@/lib/store";

export const dynamic = "force-dynamic";

export async function GET(req: NextRequest) {
  const user = await getRequestUser(req);
  if (!user) return unauthorized();
  return NextResponse.json({ stats: computeStats(getDb()) });
}
