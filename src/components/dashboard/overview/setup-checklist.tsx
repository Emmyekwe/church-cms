import Link from "next/link";
import { ArrowRight, Check } from "lucide-react";

export interface SetupStep {
  label: string;
  detail: string;
  href: string;
  done: boolean;
}

/** First-run steps that get a church's site useful. Hidden once every step is done. */
export function SetupChecklist({ steps }: { steps: SetupStep[] }) {
  const remaining = steps.filter((step) => !step.done).length;
  if (remaining === 0) return null;

  return (
    <section aria-labelledby="setup-heading" className="rounded-2xl border border-[#e8ded1] bg-white">
      <div className="border-b border-[#efe7dc] px-5 pb-5 pt-5 sm:px-6">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 id="setup-heading" className="font-display text-[19px] text-[#1f1610]">Finish setting up your website</h2>
          <p className="text-[13px] text-[#6b5f55] tabular-nums">{steps.length - remaining} of {steps.length} done</p>
        </div>
        <div className="mt-3 h-1.5 overflow-hidden rounded-full bg-[#f4ede4]" aria-hidden="true">
          <div className="h-full rounded-full bg-[#f2a65a]" style={{ width: `${Math.max(4, ((steps.length - remaining) / steps.length) * 100)}%` }} />
        </div>
      </div>
      <ol className="divide-y divide-[#f2ebe2]">
        {steps.map((step, index) => (
          <li key={step.label}>
            <Link href={step.href} className="group flex items-center gap-4 px-5 py-4 transition-colors hover:bg-[#fbf8f4] sm:px-6">
              <span
                className={`flex size-8 shrink-0 items-center justify-center rounded-full text-[13px] font-semibold tabular-nums ${step.done ? "bg-[#5f8a4e] text-white" : "bg-[#1b120c] text-[#f2a65a]"}`}
                aria-hidden="true"
              >
                {step.done ? <Check size={14} strokeWidth={3} /> : index + 1}
              </span>
              <span className="min-w-0 flex-1">
                <span className={`block text-[14px] font-medium ${step.done ? "text-[#8f8174] line-through decoration-[#d8cbbb]" : "text-[#1f1610]"}`}>
                  {step.label}
                  <span className="sr-only">{step.done ? " (done)" : " (to do)"}</span>
                </span>
                {!step.done && <span className="mt-0.5 block text-[13px] text-[#6b5f55]">{step.detail}</span>}
              </span>
              {!step.done && (
                <span className="flex size-8 shrink-0 items-center justify-center rounded-full border border-[#e8ded1] text-[#6b5f55] transition-colors group-hover:border-[#1b120c] group-hover:bg-[#1b120c] group-hover:text-white" aria-hidden="true">
                  <ArrowRight size={14} />
                </span>
              )}
            </Link>
          </li>
        ))}
      </ol>
    </section>
  );
}
