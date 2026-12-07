import type { Metadata } from "next";
import { Suspense } from "react";
import { DashboardShell } from "@/components/dashboard/dashboard-shell";
import { getDashboardWorkspace } from "@/lib/workspace";

export const metadata: Metadata = {
  title: "ChurchFlow Dashboard",
};

export const instant = false;

async function DashboardFrame({ children }: { children: React.ReactNode }) {
  const workspace = await getDashboardWorkspace();
  return <DashboardShell workspace={workspace}>{children}</DashboardShell>;
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  return (
    <Suspense fallback={<div className="min-h-screen bg-[#fbf8f4]" aria-label="Loading dashboard" />}>
      <DashboardFrame>{children}</DashboardFrame>
    </Suspense>
  );
}
