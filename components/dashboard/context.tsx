"use client";
import { createContext, useContext } from "react";
import type { Agent, Brain } from "@/lib/types";

export interface DashCtx {
  brain: Brain;
  username: string;
  uploads: boolean;
  origin: string;
  op: <T = unknown>(op: string, args?: Record<string, unknown>) => Promise<T | null>;
  refresh: () => Promise<void>;
  highlight: string | null;
  setHighlight: (id: string | null) => void;
  openLobe: (id: string) => void;
  agent: (id?: string) => Agent | undefined;
}

export const Ctx = createContext<DashCtx | null>(null);
export function useDash() {
  const c = useContext(Ctx);
  if (!c) throw new Error("useDash outside provider");
  return c;
}
