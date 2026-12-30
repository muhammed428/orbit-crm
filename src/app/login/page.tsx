import type { Metadata } from "next";
import { Suspense } from "react";
import { LoginView } from "@/components/auth/LoginView";

export const metadata: Metadata = {
  title: "Sign in",
  description:
    "Sign in to Orbit CRM to manage contacts, leads, deals and follow-ups. Explore the live demo with the Admin or Sales Rep account.",
  openGraph: {
    title: "Sign in · Orbit CRM",
    description: "Sign in to your Orbit CRM workspace or explore the live demo with a quick-login account.",
  },
};

export default function LoginPage() {
  return (
    <Suspense
      fallback={
        <div className="grid min-h-screen place-items-center bg-paper">
          <div className="h-9 w-9 animate-spin rounded-full border-2 border-lilac-2 border-t-primary" />
        </div>
      }
    >
      <LoginView />
    </Suspense>
  );
}
