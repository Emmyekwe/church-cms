"use client";

import { useId } from "react";
import { ColorField, FieldLabel, Segmented } from "@/components/studio/fields";
import { FONT_IDS, FONT_PAIRINGS, type FontId, type ThemeConfig } from "@/lib/site/schema";
import { FONT_PAIRING_LABELS, FONTS, PAIRING_FONTS, resolvedFonts } from "@/lib/site/theme";
import { useEditorStore } from "@/store/useEditorStore";

const COLORS: { key: "primaryColor" | "accentColor" | "backgroundColor" | "surfaceColor" | "textColor"; label: string }[] = [
  { key: "primaryColor", label: "Primary" },
  { key: "accentColor", label: "Accent" },
  { key: "backgroundColor", label: "Background" },
  { key: "surfaceColor", label: "Surface" },
  { key: "textColor", label: "Text" },
];

const RADIUS_OPTIONS = [
  { value: "none", label: "Square" },
  { value: "md", label: "Soft" },
  { value: "xl", label: "Round" },
] as const satisfies readonly { value: ThemeConfig["borderRadius"]; label: string }[];

function SectionTitle({ children }: { children: React.ReactNode }) {
  return <h3 className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[#a06b3b]">{children}</h3>;
}

function FontSelect({ label, value, sample, onChange }: { label: string; value: FontId; sample: string; onChange: (font: FontId) => void }) {
  const id = useId();
  return (
    <div>
      <FieldLabel htmlFor={id}>{label}</FieldLabel>
      <select
        id={id}
        value={value}
        onChange={(event) => { const font = FONT_IDS.find((item) => item === event.target.value); if (font) onChange(font); }}
        className="mt-1.5 h-9 w-full rounded-lg border border-[#e2d7c5] bg-white px-2 text-[13px] text-[#392719] outline-none focus:border-[#8b5a2b]"
      >
        {(["Serif", "Sans serif"] as const).map((category) => (
          <optgroup key={category} label={category}>
            {FONT_IDS.filter((font) => FONTS[font].category === category).map((font) => <option key={font} value={font}>{FONTS[font].label}</option>)}
          </optgroup>
        ))}
      </select>
      <p className="mt-1.5 truncate text-[17px] text-[#392719]" style={{ fontFamily: FONTS[value].stack }}>{sample}</p>
    </div>
  );
}

/** Global theme: colors, fonts and corner style. Individual text can be restyled from the canvas toolbar. */
export function ThemePanel() {
  const theme = useEditorStore((state) => state.theme);
  const setTheme = useEditorStore((state) => state.setTheme);
  const updateTheme = useEditorStore((state) => state.updateTheme);
  const fonts = resolvedFonts(theme);

  return (
    <div className="space-y-7">
      <section className="space-y-3">
        <SectionTitle>Colors</SectionTitle>
        {COLORS.map(({ key, label }) => (
          <ColorField key={key} label={label} value={theme[key]} onChange={(value) => setTheme(key, value)} />
        ))}
      </section>

      <section className="space-y-4">
        <SectionTitle>Fonts</SectionTitle>
        <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Font pairing presets">
          {FONT_PAIRINGS.map((pairing) => {
            const preset = PAIRING_FONTS[pairing];
            const active = theme.headingFont === null && theme.bodyFont === null && theme.fontPairing === pairing;
            return (
              <button
                key={pairing}
                type="button"
                aria-pressed={active}
                title={FONT_PAIRING_LABELS[pairing]}
                onClick={() => updateTheme({ fontPairing: pairing, headingFont: null, bodyFont: null })}
                className={`rounded-lg border px-2 py-2 text-left transition-colors ${active ? "border-[#8b5a2b] bg-[#fbf8f3]" : "border-[#e2d7c5] hover:bg-[#fbf8f3]"}`}
              >
                <span className="block text-lg leading-none text-[#392719]" style={{ fontFamily: FONTS[preset.heading].stack }}>Aa</span>
                <span className="mt-1 block truncate text-[10px] text-[#8a7d6b]">{FONT_PAIRING_LABELS[pairing]}</span>
              </button>
            );
          })}
        </div>
        <FontSelect label="Headings" value={fonts.heading} sample="Find a place to belong" onChange={(font) => setTheme("headingFont", font)} />
        <FontSelect label="Body text" value={fonts.body} sample="Join us this Sunday" onChange={(font) => setTheme("bodyFont", font)} />
        <p className="text-[11px] leading-4 text-[#9a8c79]">To change the font, size or color of one piece of text, click it in the preview and use the text toolbar.</p>
      </section>

      <section className="space-y-4">
        <SectionTitle>Shape</SectionTitle>
        <Segmented label="Corners" value={theme.borderRadius} options={RADIUS_OPTIONS} onChange={(value) => setTheme("borderRadius", value)} layoutId="studio-radius" />
      </section>
    </div>
  );
}
