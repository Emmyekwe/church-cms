"use client";

import { useState } from "react";
import { Check, Globe } from "lucide-react";
import { useWorkspace } from "@/components/dashboard/workspace-context";

/** Basic site details. Saving is not connected yet. */
export function SiteInfoForm() {
  const [saved, setSaved] = useState(false);
  const { church } = useWorkspace();

  return (
    <section className="rounded-xl border border-[#e2d7c5] bg-white p-6">
        <div className="flex items-center gap-3 border-b border-[#eee6da] pb-5">
          <span className="flex size-10 items-center justify-center rounded-lg bg-[#f3ece1] text-[#8b5a2b]"><Globe size={17} /></span>
          <div><h2 className="text-sm font-semibold text-[#392719]">Site information</h2><p className="mt-1 text-[10px] text-[#766b5d]">Basic details for {church?.name ?? "your church"}</p></div>
        </div>
        <form
          className="mt-5 space-y-4"
          onSubmit={(event) => {
            event.preventDefault();
            setSaved(true);
            window.setTimeout(() => setSaved(false), 1800);
          }}
        >
          <div><label htmlFor="church-name" className="text-[10px] font-semibold text-[#514638]">Church name</label><input id="church-name" name="churchName" defaultValue={church?.name ?? ""} className="mt-2 h-10 w-full rounded-lg border border-[#e2d7c5] px-3 text-xs outline-none focus:border-[#a06b3b]" /></div>
          <div><label htmlFor="church-slug" className="text-[10px] font-semibold text-[#514638]">Site address</label><div className="mt-2 flex h-10 items-center rounded-lg border border-[#e2d7c5]"><span className="border-r border-[#e2d7c5] px-3 text-[10px] text-[#766b5d]">/site/</span><input id="church-slug" name="slug" defaultValue={church?.slug ?? ""} className="min-w-0 flex-1 px-3 text-xs outline-none" /></div></div>
          <div><label htmlFor="church-location" className="text-[10px] font-semibold text-[#514638]">Location</label><input id="church-location" name="location" placeholder="Street address, city" className="mt-2 h-10 w-full rounded-lg border border-[#e2d7c5] px-3 text-xs outline-none focus:border-[#a06b3b]" /></div>
          <button className="flex h-10 items-center gap-2 rounded-lg bg-[#4a2e1b] px-4 text-xs font-semibold text-white">
            {saved ? <><Check size={13} /> Saved</> : "Save settings"}
          </button>
        </form>
      </section>
  );
}
