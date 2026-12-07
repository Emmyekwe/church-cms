"use client";

import { Segmented, TextField } from "@/components/studio/fields";
import { LogoField } from "@/components/studio/header/logo-field";
import { NavEditor } from "@/components/studio/header/nav-editor";
import { SHORT_TEXT, type ThemeConfig } from "@/lib/site/schema";
import { useEditorStore } from "@/store/useEditorStore";

const HEADER_OPTIONS = [
  { value: "split", label: "Split" },
  { value: "centered", label: "Centered" },
  { value: "transparent", label: "Over hero" },
] as const satisfies readonly { value: ThemeConfig["headerStyle"]; label: string }[];

/** Header settings: logo, name, layout, menu and button. */
export function HeaderFields() {
  const header = useEditorStore((state) => state.theme.header);
  const headerStyle = useEditorStore((state) => state.theme.headerStyle);
  const setTheme = useEditorStore((state) => state.setTheme);
  const updateHeader = useEditorStore((state) => state.updateHeader);

  return (
    <div>
      <h3 className="text-[14px] font-semibold text-[#1f1610]">Header</h3>
      <p className="mt-1 text-[11px] leading-4 text-[#8f8174]">Click the church name or a menu link in the preview to edit it in place.</p>
      <div className="mt-4 space-y-5">
        <LogoField header={header} />

        <div className="space-y-3">
          <label className="flex items-center gap-2 text-[12px] font-medium text-[#3f342b]">
            <input type="checkbox" checked={header.showName} onChange={(event) => updateHeader({ showName: event.target.checked })} className="size-4 accent-[#c97a2e]" />
            Show church name
          </label>
          {header.showName && (
            <TextField
              label="Name shown"
              value={header.brandText}
              placeholder="Your church name"
              maxLength={SHORT_TEXT}
              hint="Leave empty to use your church name."
              onChange={(brandText) => updateHeader({ brandText }, "brandText")}
            />
          )}
        </div>

        <Segmented label="Layout" value={headerStyle} options={HEADER_OPTIONS} onChange={(value) => setTheme("headerStyle", value)} layoutId="studio-header-style" />

        <NavEditor header={header} />

        <div className="space-y-3">
          <TextField label="Header button" value={header.ctaLabel} placeholder="e.g. Plan a visit" maxLength={SHORT_TEXT} hint="Leave empty for no button." onChange={(ctaLabel) => updateHeader({ ctaLabel }, "ctaLabel")} />
          {header.ctaLabel && (
            <TextField label="Button link" value={header.ctaHref} placeholder="#visit or https://" maxLength={SHORT_TEXT} onChange={(ctaHref) => updateHeader({ ctaHref }, "ctaHref")} />
          )}
        </div>
      </div>
    </div>
  );
}
