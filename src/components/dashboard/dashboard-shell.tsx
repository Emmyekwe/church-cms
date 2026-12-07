"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { ArrowUpRight, ChevronsLeft, ChevronsRight, Church } from "lucide-react";
import { useSidebarCollapsed } from "@/components/dashboard/use-sidebar-collapsed";
import type { DashboardWorkspace } from "@/types/workspace";
import { getPageTitle } from "@/components/dashboard/nav-items";
import { DashboardNavLinks } from "@/components/dashboard/nav-links";
import { MobileNav } from "@/components/dashboard/mobile-nav";
import { WorkspaceProvider } from "@/components/dashboard/workspace-context";

export function DashboardShell({
  workspace,
  children,
}: {
  workspace: DashboardWorkspace;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const firstName = workspace.userName.split(/\s+/)[0] ?? workspace.userName;
  const title = getPageTitle(pathname, firstName);
  const churchName = workspace.church?.name ?? "No church site yet";
  const [collapsed, setCollapsed] = useSidebarCollapsed();

  // Ctrl/Cmd+B toggles the sidebar, except while typing.
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (!(event.ctrlKey || event.metaKey) || event.key.toLowerCase() !== "b" || event.shiftKey || event.altKey) return;
      if (event.target instanceof HTMLElement && event.target.closest("input, textarea, select, [contenteditable]")) return;
      event.preventDefault();
      setCollapsed(!collapsed);
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [collapsed, setCollapsed]);

  return (
    <WorkspaceProvider workspace={workspace}>
      <div className="min-h-screen bg-[#fbf8f4] text-[#1f1610]">
        <aside
          id="dashboard-sidebar"
          className={`fixed inset-y-0 left-0 z-40 hidden flex-col bg-[#1b120c] text-white transition-[width] duration-200 ease-out motion-reduce:transition-none lg:flex ${collapsed ? "w-[76px]" : "w-[256px]"}`}
        >
          <div className={`flex h-[76px] shrink-0 items-center gap-3 ${collapsed ? "justify-center px-0" : "px-5"}`}>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-xl bg-[#f2a65a] text-[#1b120c]" title={collapsed ? "churchflow" : undefined}>
              <Church size={18} strokeWidth={2} aria-hidden="true" />
            </span>
            {!collapsed && (
              <div className="min-w-0">
                <p className="font-[family-name:var(--font-display)] text-[17px] font-semibold leading-none tracking-[-0.03em]">churchflow</p>
                <p className="mt-1 truncate text-[12px] text-white/55">{churchName}</p>
              </div>
            )}
          </div>
          <button
            type="button"
            onClick={() => setCollapsed(!collapsed)}
            aria-controls="dashboard-sidebar"
            aria-expanded={!collapsed}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
            title={`${collapsed ? "Expand" : "Collapse"} sidebar (Ctrl+B)`}
            className="absolute -right-3 top-[64px] z-10 flex size-6 items-center justify-center rounded-full border border-[#e8ded1] bg-white text-[#6b5f55] shadow-[0_1px_3px_rgb(27,18,12,0.18)] hover:text-[#1b120c] focus-visible:outline-2 focus-visible:outline-[#c97a2e]"
          >
            {collapsed ? <ChevronsRight size={13} aria-hidden="true" /> : <ChevronsLeft size={13} aria-hidden="true" />}
          </button>
          <DashboardNavLinks layoutId="dashboard-sidebar-navigation" collapsed={collapsed} />
        </aside>

        <div className={`transition-[padding] duration-200 ease-out motion-reduce:transition-none ${collapsed ? "lg:pl-[76px]" : "lg:pl-[256px]"}`}>
          <header className="sticky top-0 z-30 border-b border-[#efe7dc] bg-[#fbf8f4]/90 backdrop-blur-md">
            <div className="mx-auto flex h-[76px] max-w-[1180px] items-center justify-between gap-3 px-5 sm:px-8">
              <div className="flex min-w-0 items-center gap-3">
                <MobileNav />
                <div className="min-w-0">
                  <p className="truncate text-[12px] text-[#8f8174] lg:hidden">{churchName}</p>
                  <h1 className="truncate font-[family-name:var(--font-display)] text-[22px] font-semibold tracking-[-0.03em] text-[#1f1610] sm:text-[26px]">{title}</h1>
                </div>
              </div>
              {workspace.church && (
                <Link
                  href={`/site/${workspace.church.slug}`}
                  target="_blank"
                  className="hidden h-10 shrink-0 items-center gap-1.5 rounded-full border border-[#e8ded1] bg-white px-4 text-[13px] font-medium text-[#1b120c] transition-colors hover:border-[#d8cbbb] hover:bg-[#f4ede4] md:inline-flex"
                >
                  View your website
                  <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              )}
            </div>
          </header>
          <main>{children}</main>
        </div>
      </div>
    </WorkspaceProvider>
  );
}
