"use client";

import { useEffect, useRef, type ReactNode } from "react";
import { Provider } from "react-redux";
import { usePathname } from "next/navigation";
import { MotionConfig } from "motion/react";
import { makeStore, type AppStore } from "@/store";
import { fetchSession } from "@/store/slices/sessionSlice";
import { ToastHost } from "@/components/ui/ToastHost";

const APP_PREFIXES = ["/dashboard", "/contacts", "/leads", "/pipeline", "/tasks", "/reports"];

export function Providers({ children }: { children: ReactNode }) {
  const storeRef = useRef<AppStore | null>(null);
  if (!storeRef.current) storeRef.current = makeStore();
  const pathname = usePathname();

  useEffect(() => {
    const store = storeRef.current;
    if (!store) return;
    const inApp = APP_PREFIXES.some((prefix) => pathname === prefix || pathname.startsWith(`${prefix}/`));
    if (inApp && store.getState().session.status === "idle") {
      store.dispatch(fetchSession());
    }
  }, [pathname]);

  return (
    <Provider store={storeRef.current}>
      <MotionConfig reducedMotion="user">
        {children}
        <ToastHost />
      </MotionConfig>
    </Provider>
  );
}
