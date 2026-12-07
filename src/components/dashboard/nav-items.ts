import {
  CalendarDays,
  Files,
  HandCoins,
  Image,
  LayoutDashboard,
  LayoutTemplate,
  Mic2,
  PanelsTopLeft,
  Settings,
  type LucideIcon,
} from "lucide-react";

export interface DashboardNavItem {
  label: string;
  href: string;
  title: string;
  icon: LucideIcon;
}

export const WORKSPACE_NAV: DashboardNavItem[] = [
  { label: "Overview", href: "/dashboard", title: "Overview", icon: LayoutDashboard },
  { label: "Templates", href: "/dashboard/templates", title: "Template gallery", icon: LayoutTemplate },
  { label: "Visual editor", href: "/dashboard/studio", title: "Website studio", icon: PanelsTopLeft },
  { label: "Sermons", href: "/dashboard/sermons", title: "Sermons", icon: Mic2 },
  { label: "Events", href: "/dashboard/events", title: "Events", icon: CalendarDays },
  { label: "Giving", href: "/dashboard/giving", title: "Giving", icon: HandCoins },
  { label: "Pages", href: "/dashboard/pages", title: "Pages & navigation", icon: Files },
  { label: "Media", href: "/dashboard/media", title: "Media library", icon: Image },
];

export const SETTINGS_NAV: DashboardNavItem = {
  label: "Settings",
  href: "/dashboard/settings",
  title: "Church settings",
  icon: Settings,
};

export function isActiveNavItem(item: DashboardNavItem, pathname: string) {
  return pathname === item.href || (item.href !== "/dashboard" && pathname.startsWith(`${item.href}/`));
}

export function getPageTitle(pathname: string, firstName: string) {
  if (pathname === "/dashboard") return `Welcome back, ${firstName}`;
  const item = [...WORKSPACE_NAV, SETTINGS_NAV].find(
    (navItem) => navItem.href !== "/dashboard" && (pathname === navItem.href || pathname.startsWith(`${navItem.href}/`)),
  );
  return item?.title ?? "Dashboard";
}
