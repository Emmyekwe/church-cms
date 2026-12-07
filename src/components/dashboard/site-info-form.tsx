"use client";

import { useState, useTransition, type FormEvent } from "react";
import { ExternalLink, Globe } from "lucide-react";
import { updateSiteNameAction } from "@/actions/site";
import { fieldClass, FormError, labelClass, SaveButton } from "@/components/dashboard/content/ui";
import { useWorkspace } from "@/components/dashboard/workspace-context";

/** The church's name (shown in the website header and footer) and its address. */
export function SiteInfoForm({ canEdit }: { canEdit: boolean }) {
  const { church } = useWorkspace();
  const [status, setStatus] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, startTransition] = useTransition();
  if (!church) return null;

  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const name = String(new FormData(event.currentTarget).get("churchName") ?? "");
    setError(null);
    setStatus(null);
    startTransition(async () => {
      const result = await updateSiteNameAction(name);
      if (result.ok) startTransition(() => setStatus("Saved. Your website shows the new name."));
      else setError(result.error);
    });
  }

  return (
    <section className="rounded-2xl border border-[#e8ded1] bg-white p-6">
      <div className="flex items-center gap-3 border-b border-[#efe7dc] pb-5">
        <span className="flex size-10 items-center justify-center rounded-lg bg-[#f4ede4] text-[#a1561a]"><Globe size={17} aria-hidden="true" /></span>
        <div>
          <h2 className="font-display text-[19px] text-[#1f1610]">Site information</h2>
          <p className="mt-0.5 text-[12px] text-[#6b5f55]">How your church appears on its website.</p>
        </div>
      </div>
      <form className="mt-5 space-y-5" onSubmit={submit}>
        <div>
          <label htmlFor="church-name" className={labelClass}>Church name</label>
          <input id="church-name" name="churchName" required minLength={2} maxLength={80} defaultValue={church.name} disabled={!canEdit} className={`${fieldClass} disabled:bg-[#fbf8f4] disabled:text-[#6b5f55]`} />
          <p className="mt-1.5 text-[12px] text-[#8f8174]">{canEdit ? "Shown in your website's header and footer." : "Only a church admin can change the name."}</p>
        </div>
        <div>
          <p className={labelClass}>Website address</p>
          <a href={`/site/${church.slug}`} target="_blank" rel="noreferrer" className="mt-1.5 inline-flex items-center gap-1.5 text-[13px] font-medium text-[#a1561a] underline-offset-2 hover:underline">
            /site/{church.slug} <ExternalLink size={12} aria-hidden="true" />
          </a>
          <p className="mt-1 text-[12px] text-[#8f8174]">Set when the site was created. Service times and your address are edited in the website editor.</p>
        </div>
        <FormError message={error} />
        <p role="status" className={status ? "rounded-lg bg-[#eef4ea] px-3 py-2 text-[13px] text-[#3f5f33]" : "sr-only"}>{status}</p>
        {canEdit && <SaveButton pending={pending}>Save changes</SaveButton>}
      </form>
    </section>
  );
}
