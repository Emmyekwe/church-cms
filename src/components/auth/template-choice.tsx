import { CHURCH_TEMPLATES } from "@/lib/templates";

/** Which template the new church site starts from. Preselected when the visitor picked one on the home page. */
export function TemplateChoice({ initialId }: { initialId: string | null }) {
  const selected = CHURCH_TEMPLATES.some((template) => template.id === initialId) ? initialId : CHURCH_TEMPLATES[0].id;
  return (
    <fieldset>
      <legend className="mb-2 block text-xs font-medium text-[#3a2e25]">Start your website from</legend>
      <div className="grid gap-2">
        {CHURCH_TEMPLATES.map((template) => (
          <label
            key={template.id}
            className="flex items-center gap-2.5 rounded-xl border border-[#e8ded1] bg-white px-3 py-2.5 transition has-checked:border-[#c97a2e] has-checked:bg-[#fbf8f4] has-checked:ring-2 has-checked:ring-[#c97a2e]/15 has-focus-visible:ring-2 has-focus-visible:ring-[#c97a2e]/40"
          >
            <input type="radio" name="templateId" value={template.id} defaultChecked={template.id === selected} className="sr-only" />
            <span className="flex shrink-0 -space-x-1" aria-hidden="true">
              {[template.themeConfig.primaryColor, template.themeConfig.accentColor].map((color) => (
                <span key={color} className="size-3.5 rounded-full border border-white" style={{ backgroundColor: color }} />
              ))}
            </span>
            <span className="flex min-w-0 flex-1 items-baseline justify-between gap-3">
              <span className="truncate text-[13px] font-semibold text-[#1f1610]">{template.name}</span>
              <span className="shrink-0 text-[12px] text-[#6b5f55]">{template.category}</span>
            </span>
          </label>
        ))}
      </div>
      <p className="mt-1.5 text-[11px] text-[#807265]">You can change the words, colours and sections afterwards.</p>
    </fieldset>
  );
}
