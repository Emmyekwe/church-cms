"use client";

import { useRef, useState } from "react";
import { ImageUp, Loader2, Trash2 } from "lucide-react";
import { Segmented } from "@/components/studio/fields";
import { resizeLogo } from "@/components/studio/header/resize-logo";
import type { HeaderConfig } from "@/lib/site/schema";
import { useEditorStore } from "@/store/useEditorStore";

const SIZE_OPTIONS = [
  { value: "sm", label: "Small" },
  { value: "md", label: "Medium" },
  { value: "lg", label: "Large" },
] as const satisfies readonly { value: HeaderConfig["logoSize"]; label: string }[];

/** Upload, replace or remove the site logo, and choose its size. */
export function LogoField({ header }: { header: HeaderConfig }) {
  const updateHeader = useEditorStore((state) => state.updateHeader);
  const primary = useEditorStore((state) => state.theme.primaryColor);
  const inputRef = useRef<HTMLInputElement>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onFile = async (file: File | undefined) => {
    if (!file) return;
    setBusy(true);
    setError(null);
    try {
      updateHeader({ logo: await resizeLogo(file) });
    } catch (problem) {
      setError(problem instanceof Error ? problem.message : "That image couldn't be used.");
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = "";
    }
  };

  return (
    <div className="space-y-3">
      <p className="text-[12px] font-medium text-[#514638]">Logo</p>
      <div className="flex items-center gap-3">
        {/* Shown on the header color, so you can judge contrast. */}
        <div className="flex h-14 w-24 shrink-0 items-center justify-center rounded-lg border border-[#e2d7c5] p-1.5" style={{ background: primary }}>
          {header.logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={header.logo} alt="Current logo" className="max-h-full max-w-full object-contain" />
          ) : (
            <span className="text-[10px] text-white/70">No logo</span>
          )}
        </div>
        <div className="flex flex-col gap-1.5">
          <button
            type="button"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
            className="flex h-8 items-center gap-1.5 rounded-lg border border-[#e2d7c5] bg-white px-3 text-[12px] font-semibold text-[#4a2e1b] hover:bg-[#f3ece1] disabled:opacity-60"
          >
            {busy ? <Loader2 size={13} className="animate-spin" aria-hidden="true" /> : <ImageUp size={13} aria-hidden="true" />}
            {header.logo ? "Replace" : "Upload logo"}
          </button>
          {header.logo && (
            <button type="button" onClick={() => updateHeader({ logo: null })} className="flex items-center gap-1 text-[11px] text-[#8a7d6b] hover:text-[#8f3a26]">
              <Trash2 size={11} aria-hidden="true" /> Remove
            </button>
          )}
        </div>
        <input ref={inputRef} type="file" accept="image/png,image/jpeg,image/webp,image/svg+xml" className="sr-only" tabIndex={-1} aria-hidden="true" onChange={(event) => onFile(event.target.files?.[0])} />
      </div>
      {error && <p role="alert" className="text-[11px] leading-4 text-[#8f3a26]">{error}</p>}
      <p className="text-[11px] leading-4 text-[#9a8c79]">PNG, JPEG, WebP or SVG. A transparent background works best.</p>
      {header.logo && (
        <Segmented label="Logo size" value={header.logoSize} options={SIZE_OPTIONS} onChange={(logoSize) => updateHeader({ logoSize })} layoutId="studio-logo-size" />
      )}
    </div>
  );
}
