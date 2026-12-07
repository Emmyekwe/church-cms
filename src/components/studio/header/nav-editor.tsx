"use client";

import { useCallback } from "react";
import { Plus, X } from "lucide-react";
import { DragHandle, DropLine, useDragReorder } from "@/components/studio/canvas/drag-reorder";
import { indexMapper, moveItem, remapListStyles, type ListChange } from "@/lib/site/edit";
import { MAX_NAV_ITEMS, type HeaderConfig, type NavItem } from "@/lib/site/schema";
import { automaticNavItems } from "@/lib/site/theme";
import { useEditorStore } from "@/store/useEditorStore";

const input = "h-8 min-w-0 rounded-md border border-[#e2d7c5] bg-white px-2 text-[12px] text-[#392719] outline-none focus:border-[#8b5a2b]";

/** The header menu: automatic (one link per section) or a custom list of links. */
export function NavEditor({ header }: { header: HeaderConfig }) {
  const updateHeader = useEditorStore((state) => state.updateHeader);
  const blocks = useEditorStore((state) => state.blocks);
  const items = header.navigation;

  /** Writes a new menu and keeps per-link text styles attached to the right links. */
  const save = useCallback((navigation: NavItem[] | null, change?: ListChange, editKey?: string) => {
    const textStyles = change ? remapListStyles(header.textStyles, "navigation", indexMapper(change)) : header.textStyles;
    updateHeader({ navigation, textStyles }, editKey);
  }, [header.textStyles, updateHeader]);

  const onMove = useCallback((from: number, to: number) => {
    if (items) save(moveItem(items, from, to), { kind: "move", from, to });
  }, [items, save]);
  const { drag, start, onHandleKeyDown, dropSide } = useDragReorder({ group: "nav-items", onMove });

  if (!items) {
    return (
      <div>
        <p className="text-[12px] font-medium text-[#514638]">Menu</p>
        <p className="mt-1 text-[11px] leading-4 text-[#8a7d6b]">The menu links to your page sections automatically.</p>
        <button
          type="button"
          onClick={() => save(automaticNavItems(blocks))}
          className="mt-2 h-8 rounded-lg border border-[#e2d7c5] bg-white px-3 text-[12px] font-semibold text-[#4a2e1b] hover:bg-[#f3ece1]"
        >
          Customize menu
        </button>
      </div>
    );
  }

  const newId = () => `link-${Math.random().toString(36).slice(2, 8)}`;
  return (
    <fieldset>
      <legend className="text-[12px] font-medium text-[#514638]">Menu links</legend>
      <ul className="mt-1.5 space-y-1.5">
        {items.map((item, index) => (
          <li key={item.id} data-sort-group="nav-items" className={`relative flex items-center gap-1 rounded-lg border border-[#ebe3d7] bg-[#fbf8f3] p-1.5 ${drag?.from === index ? "opacity-40" : ""}`}>
            <DropLine side={dropSide(index, items.length)} />
            <DragHandle label={`Move ${item.label || "link"}`} onPointerDown={(event) => start(event, index)} onKeyDown={(event) => onHandleKeyDown(event, index, items.length)} className="h-8 w-5 shrink-0 text-[#b3a693] hover:text-[#4a2e1b]" />
            <input aria-label={`Link ${index + 1} label`} value={item.label} maxLength={40} placeholder="Label" className={`${input} w-0 flex-1`}
              onChange={(event) => save(items.map((link) => (link.id === item.id ? { ...link, label: event.target.value } : link)), undefined, `nav.${item.id}.label`)} />
            <input aria-label={`Link ${index + 1} address`} value={item.href} maxLength={300} placeholder="#visit or https://" className={`${input} w-0 flex-1`}
              onChange={(event) => save(items.map((link) => (link.id === item.id ? { ...link, href: event.target.value } : link)), undefined, `nav.${item.id}.href`)} />
            <button type="button" onClick={() => save(items.filter((link) => link.id !== item.id), { kind: "remove", index })} aria-label={`Remove link ${index + 1}`} className="flex size-7 shrink-0 items-center justify-center rounded-md text-[#9a8c79] hover:bg-white hover:text-[#8f3a26]">
              <X size={13} />
            </button>
          </li>
        ))}
      </ul>
      <div className="mt-2 flex items-center justify-between">
        {items.length < MAX_NAV_ITEMS ? (
          <button type="button" onClick={() => save([...items, { id: newId(), label: "New link", href: "#" }])} className="flex items-center gap-1 text-[12px] font-semibold text-[#8b5a2b] hover:text-[#4a2e1b]">
            <Plus size={13} aria-hidden="true" /> Add link
          </button>
        ) : <span className="text-[11px] text-[#9a8c79]">Up to {MAX_NAV_ITEMS} links</span>}
        <button type="button" onClick={() => save(null)} className="text-[11px] text-[#8a7d6b] underline-offset-2 hover:text-[#4a2e1b] hover:underline">
          Use automatic menu
        </button>
      </div>
      <p className="mt-1.5 text-[11px] leading-4 text-[#9a8c79]">Use #visit, #sermons, #events, #ministries or #give to jump to a section, or a full https:// link.</p>
    </fieldset>
  );
}
