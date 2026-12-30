"use client";

import { type ReactNode } from "react";
import { createPortal } from "react-dom";

/** Renders overlays at the document root so transformed/overflow parents can't clip them. */
export function Portal({ children }: { children: ReactNode }) {
  if (typeof document === "undefined") return null;
  return createPortal(children, document.body);
}
