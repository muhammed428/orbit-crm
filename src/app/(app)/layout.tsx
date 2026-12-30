import { redirect } from "next/navigation";
import type { ReactNode } from "react";
import { AppShell } from "@/components/layout/AppShell";
import { getSessionUser } from "@/lib/session";

/**
 * Server-side auth check for every workspace page. Middleware handles the
 * fast redirect; this layout validates the signed cookie against the DB too.
 */
export default async function AppLayout({ children }: { children: ReactNode }) {
  const user = await getSessionUser();
  if (!user) redirect("/login");
  return <AppShell>{children}</AppShell>;
}
