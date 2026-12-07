"use client";

import { createContext, useContext } from "react";
import type { DashboardWorkspace } from "@/types/workspace";

const WorkspaceContext = createContext<DashboardWorkspace | null>(null);

export function WorkspaceProvider({
  workspace,
  children,
}: {
  workspace: DashboardWorkspace;
  children: React.ReactNode;
}) {
  return <WorkspaceContext.Provider value={workspace}>{children}</WorkspaceContext.Provider>;
}

export function useWorkspace() {
  const workspace = useContext(WorkspaceContext);
  if (!workspace) throw new Error("useWorkspace must be used inside the dashboard layout.");
  return workspace;
}

/** The church name to show in copy, with a neutral fallback for accounts without a site. */
export function useChurchName() {
  return useWorkspace().church?.name ?? "your church";
}
