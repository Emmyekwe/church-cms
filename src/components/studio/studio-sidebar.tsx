"use client";

import { useState } from "react";
import { ActiveTabPill } from "@/components/motion/primitives";
import { SectionList } from "@/components/studio/section-list";
import { SelectedBlockEditor } from "@/components/studio/studio-inspector";
import { ThemePanel } from "@/components/studio/theme-panel";

type Tab = "sections" | "theme" | "edit";

const TABS: { id: Tab; label: string; narrowOnly?: boolean }[] = [
  { id: "sections", label: "Sections" },
  { id: "theme", label: "Theme" },
  // On wide screens the selected section is edited in the right-hand inspector instead.
  { id: "edit", label: "Edit", narrowOnly: true },
];

/** Left pane: page sections and global theme, plus section editing on narrow screens. */
export function StudioSidebar() {
  const [tab, setTab] = useState<Tab>("sections");

  return (
    <aside aria-label="Studio controls" className="flex max-h-[45dvh] w-full shrink-0 flex-col border-b border-[#e8ded1] bg-white md:max-h-none md:w-[280px] md:border-b-0 md:border-r">
      <div className="border-b border-[#efe7dc] px-4 py-3">
        <div className="flex rounded-lg bg-[#f4ede4] p-1" role="tablist" aria-label="Studio panels">
          {TABS.map(({ id, label, narrowOnly }) => (
            <button
              key={id}
              type="button"
              role="tab"
              id={`studio-tab-${id}`}
              aria-selected={tab === id}
              aria-controls="studio-panel"
              onClick={() => setTab(id)}
              className={`relative isolate h-8 flex-1 rounded-md text-[12px] transition-colors ${narrowOnly ? "lg:hidden" : ""} ${tab === id ? "font-semibold text-[#1b120c]" : "text-[#6b5f55] hover:text-[#1b120c]"}`}
            >
              {tab === id && <ActiveTabPill layoutId="studio-sidebar-tab" className="bg-white shadow-[0_1px_2px_rgb(74,46,27,0.12)]" />}
              {label}
            </button>
          ))}
        </div>
      </div>
      <div id="studio-panel" role="tabpanel" aria-labelledby={`studio-tab-${tab}`} className="flex-1 overflow-y-auto p-4">
        {tab === "sections" && <SectionList />}
        {tab === "theme" && <ThemePanel />}
        {tab === "edit" && (
          <>
            <div className="lg:hidden"><SelectedBlockEditor /></div>
            <p className="hidden text-[12px] text-[#807265] lg:block">Edit the selected section in the panel on the right.</p>
          </>
        )}
      </div>
    </aside>
  );
}
