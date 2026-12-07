"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { LogOut } from "lucide-react";
import { signOutAction } from "@/actions/auth";
import { ActiveTabPill } from "@/components/motion/primitives";
import { isActiveNavItem, SETTINGS_NAV, WORKSPACE_NAV, type DashboardNavItem } from "@/components/dashboard/nav-items";
import { useWorkspace } from "@/components/dashboard/workspace-context";

function NavLink({
  item,
  layoutId,
  collapsed,
  onNavigate,
}: {
  item: DashboardNavItem;
  layoutId: string;
  collapsed: boolean;
  onNavigate?: () => void;
}) {
  const pathname = usePathname();
  const active = isActiveNavItem(item, pathname);
  const Icon = item.icon;

  return (
    <Link
      href={item.href}
      onClick={onNavigate}
      aria-current={active ? "page" : undefined}
      title={collapsed ? item.label : undefined}
      className={`relative isolate mb-1 flex h-10 items-center rounded-full text-[14px] transition-colors ${collapsed ? "justify-center px-0" : "gap-3 px-3"} ${
        active ? "font-semibold text-[#1b120c]" : "text-white/65 hover:bg-white/[0.07] hover:text-white"
      }`}
    >
      {active && <ActiveTabPill layoutId={layoutId} className="rounded-full bg-[#f2a65a]" />}
      <Icon className="relative z-10 shrink-0" size={16} strokeWidth={1.8} aria-hidden="true" />
      <span className={collapsed ? "sr-only" : "relative z-10 truncate"}>{item.label}</span>
    </Link>
  );
}

/** Workspace links, settings, and the account/sign-out control, styled for the espresso sidebar. */
export function DashboardNavLinks({
  layoutId,
  collapsed = false,
  onNavigate,
}: {
  /** Must be unique per mounted instance so the active pill animates within its own list. */
  layoutId: string;
  /** Icon-only rail: labels stay available to screen readers and as tooltips. */
  collapsed?: boolean;
  onNavigate?: () => void;
}) {
  const { userInitials, userName, roleLabel } = useWorkspace();

  return (
    <>
      <nav className="flex-1 overflow-y-auto overflow-x-hidden px-3 py-5" aria-label="Dashboard navigation">
        {collapsed ? (
          <div className="mx-auto mb-3 mt-1 h-px w-6 bg-white/15" aria-hidden="true" />
        ) : (
          <p className="px-3 pb-2 text-[12px] text-white/45">Workspace</p>
        )}
        {WORKSPACE_NAV.map((item) => (
          <NavLink key={item.href} item={item} layoutId={layoutId} collapsed={collapsed} onNavigate={onNavigate} />
        ))}
      </nav>

      <div className="border-t border-white/10 p-3">
        <NavLink item={SETTINGS_NAV} layoutId={layoutId} collapsed={collapsed} onNavigate={onNavigate} />
        <form action={signOutAction}>
          <button
            type="submit"
            title={collapsed ? `${userName} · Sign out` : undefined}
            className={`mt-2 flex w-full items-center rounded-2xl bg-white/[0.06] text-left transition-colors hover:bg-white/[0.11] ${collapsed ? "justify-center p-1.5" : "gap-3 p-2.5"}`}
          >
            <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-[#f6e3cd] text-xs font-semibold text-[#1b120c]" aria-hidden="true">
              {userInitials}
            </span>
            {collapsed ? (
              <span className="sr-only">{userName}, sign out</span>
            ) : (
              <>
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[13px] font-medium">{userName}</span>
                  <span className="mt-0.5 block text-[11px] text-white/55">{roleLabel} · Sign out</span>
                </span>
                <LogOut size={14} aria-hidden="true" />
              </>
            )}
          </button>
        </form>
      </div>
    </>
  );
}
