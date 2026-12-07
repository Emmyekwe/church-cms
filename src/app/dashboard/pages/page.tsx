"use client";

import { useState } from "react";
import { Eye, FileText, Plus } from "lucide-react";

export default function PagesPage() {
  const [pages, setPages] = useState([
    { title: "Home", slug: "/", status: "Published" },
    { title: "About", slug: "/about", status: "Published" },
    { title: "Beliefs", slug: "/beliefs", status: "Draft" },
  ]);

  return (
    <div className="mx-auto max-w-[1180px] p-5 sm:p-8">
      <div className="flex items-end justify-between">
        <div><p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#a06b3b]">Site structure</p><p className="mt-2 text-sm text-[#766b5d]">{pages.length} pages</p></div>
        <button onClick={() => setPages((current) => [...current, { title: "New page", slug: "/new-page", status: "Draft" }])} className="flex h-10 items-center gap-2 rounded-lg bg-[#4a2e1b] px-4 text-xs font-semibold text-white"><Plus size={14} />New page</button>
      </div>
      <section className="mt-6 overflow-hidden rounded-xl border border-[#e2d7c5] bg-white">
        {pages.map((page) => (
          <div key={page.slug} className="flex items-center gap-3 border-b border-[#eee6da] px-5 py-4 last:border-0">
            <span className="flex size-9 items-center justify-center rounded-lg bg-[#f3ece1] text-[#8b5a2b]"><FileText size={15} /></span>
            <div className="flex-1"><p className="text-[12px] font-semibold text-[#392719]">{page.title}</p><p className="mt-1 text-[10px] text-[#766b5d]">{page.slug}</p></div>
            <span className={`rounded-full px-2 py-1 text-[9px] ${page.status === "Published" ? "bg-[#edf3e8] text-[#66744e]" : "bg-[#f3ece1] text-[#8b5a2b]"}`}>{page.status}</span>
            <button className="ml-2 text-[#766b5d]" aria-label={`Preview ${page.title}`}><Eye size={14} /></button>
          </div>
        ))}
      </section>
    </div>
  );
}
