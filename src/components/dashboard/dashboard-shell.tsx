"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { Bell, ChevronsLeft, ChevronsRight, Church, ExternalLink, Search } from "lucide-react";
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
      <div className="min-h-screen bg-[#faf7f2] text-[#30281f]">
        <aside
          id="dashboard-sidebar"
          className={`fixed inset-y-0 left-0 z-40 hidden flex-col border-r border-[#e2d7c5] bg-[#4a2e1b] text-[#fffaf3] transition-[width] duration-200 ease-out motion-reduce:transition-none lg:flex ${collapsed ? "w-[76px]" : "w-[248px]"}`}
        >
          <div className={`flex h-[72px] shrink-0 items-center gap-3 border-b border-white/10 ${collapsed ? "justify-center px-0" : "px-6"}`}>
            <span className="flex size-9 shrink-0 items-center justify-center rounded-[10px] bg-[#fffaf3] text-[#4a2e1b]" title={collapsed ? "churchflow" : undefined}>
              <Church size={18} strokeWidth={1.8} aria-hidden="true" />
            </span>
            {!collapsed && (
              <div className="min-w-0">
                <p className="text-[15px] font-semibold tracking-[-0.04em]">churchflow</p>
                <p className="mt-0.5 truncate text-[9px] uppercase tracking-[0.15em] text-[#d9c6b1]">{churchName}</p>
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
            className="absolute -right-3 top-[60px] z-10 flex size-6 items-center justify-center rounded-full border border-[#e2d7c5] bg-white text-[#766b5d] shadow-[0_1px_3px_rgb(74,46,27,0.15)] hover:text-[#4a2e1b] focus-visible:outline-2 focus-visible:outline-[#8b5a2b]"
          >
            {collapsed ? <ChevronsRight size={13} aria-hidden="true" /> : <ChevronsLeft size={13} aria-hidden="true" />}
          </button>
          <DashboardNavLinks layoutId="dashboard-sidebar-navigation" collapsed={collapsed} />
        </aside>

        <div className={`transition-[padding] duration-200 ease-out motion-reduce:transition-none ${collapsed ? "lg:pl-[76px]" : "lg:pl-[248px]"}`}>
          <header className="sticky top-0 z-30 flex h-[72px] items-center justify-between gap-3 border-b border-[#e2d7c5] bg-[#faf7f2]/95 px-5 backdrop-blur sm:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <MobileNav />
              <div className="min-w-0">
                <p className="truncate text-[10px] uppercase tracking-[0.14em] text-[#9a8169]">{churchName}</p>
                <h1 className="mt-0.5 truncate font-editorial text-[21px] tracking-[-0.035em] text-[#392719]">{title}</h1>
              </div>
            </div>
            <div className="flex shrink-0 items-center gap-2">
              <button className="hidden h-9 items-center gap-2 rounded-lg border border-[#e2d7c5] bg-white px-3 text-xs text-[#766b5d] sm:flex">
                <Search size={14} aria-hidden="true" />
                Search
                <span className="ml-3 rounded border border-[#e2d7c5] px-1.5 py-0.5 text-[9px]">⌘ K</span>
              </button>
              {workspace.church && (
                <Link
                  href={`/site/${workspace.church.slug}`}
                  target="_blank"
                  className="hidden h-9 items-center gap-2 rounded-lg border border-[#e2d7c5] bg-white px-3 text-xs text-[#4a2e1b] md:flex"
                >
                  View site
                  <ExternalLink size={13} aria-hidden="true" />
                </Link>
              )}
              <button className="flex size-9 items-center justify-center rounded-full border border-[#e2d7c5] bg-white text-[#766b5d]" aria-label="Notifications">
                <Bell size={15} aria-hidden="true" />
              </button>
            </div>
          </header>
          <main>{children}</main>
        </div>
      </div>
    </WorkspaceProvider>
  );
}
