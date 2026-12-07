"use client";

import { useState } from "react";
import { Filter, Mic2, MoreHorizontal, Plus, Search } from "lucide-react";
import { sermons as initialSermons } from "@/lib/church-data";

export default function SermonsPage() {
  const [sermons, setSermons] = useState(initialSermons);
  const [showForm, setShowForm] = useState(false);

  function addSermon(formData: FormData) {
    const title = String(formData.get("title") || "Untitled sermon");
    const speaker = String(formData.get("speaker") || "Pastor");
    setSermons((current) => [{ id: crypto.randomUUID(), title, speaker, series: "New series", date: "Today", status: "Draft" }, ...current]);
    setShowForm(false);
  }

  return (
    <div className="mx-auto max-w-[1180px] p-5 sm:p-8">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#a06b3b]">Library</p>
          <p className="mt-2 text-sm text-[#766b5d]">{sermons.length} messages</p>
        </div>
        <button onClick={() => setShowForm(true)} className="flex h-10 items-center justify-center gap-2 rounded-lg bg-[#4a2e1b] px-4 text-xs font-semibold text-white">
          <Plus size={14} /> Add sermon
        </button>
      </div>

      {showForm && (
        <form action={addSermon} className="mt-5 grid gap-3 rounded-xl border border-[#d7c7b1] bg-white p-5 sm:grid-cols-3">
          <input name="title" required placeholder="Sermon title" className="h-10 rounded-lg border border-[#e2d7c5] px-3 text-xs outline-none" />
          <input name="speaker" required placeholder="Speaker" className="h-10 rounded-lg border border-[#e2d7c5] px-3 text-xs outline-none" />
          <div className="flex gap-2">
            <button type="submit" className="h-10 flex-1 rounded-lg bg-[#4a2e1b] text-xs font-semibold text-white">Save</button>
            <button type="button" onClick={() => setShowForm(false)} className="h-10 rounded-lg border border-[#e2d7c5] px-3 text-xs">Cancel</button>
          </div>
        </form>
      )}

      <section className="mt-6 overflow-hidden rounded-xl border border-[#e2d7c5] bg-white">
        <div className="flex items-center gap-2 border-b border-[#eee6da] p-3">
          <div className="flex h-9 flex-1 items-center gap-2 rounded-lg border border-[#e2d7c5] px-3 text-[#766b5d] sm:max-w-[280px]"><Search size={14} /><input placeholder="Search sermons" className="w-full text-[11px] outline-none" /></div>
          <button className="flex h-9 items-center gap-2 rounded-lg border border-[#e2d7c5] px-3 text-[10px] text-[#766b5d]"><Filter size={13} /> Filter</button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full min-w-[720px] text-left">
            <thead className="border-b border-[#eee6da] bg-[#fcfaf7] text-[9px] uppercase tracking-[0.12em] text-[#9a8169]">
              <tr><th className="px-5 py-3 font-semibold">Sermon</th><th className="px-4 py-3 font-semibold">Speaker</th><th className="px-4 py-3 font-semibold">Series</th><th className="px-4 py-3 font-semibold">Date</th><th className="px-4 py-3 font-semibold">Status</th><th /></tr>
            </thead>
            <tbody>
              {sermons.map((sermon) => (
                <tr key={sermon.id} className="border-b border-[#f1ebdf] last:border-0">
                  <td className="px-5 py-3.5"><div className="flex items-center gap-3"><span className="flex size-9 items-center justify-center rounded-lg bg-[#f3ece1] text-[#8b5a2b]"><Mic2 size={15} /></span><span className="text-[12px] font-semibold text-[#392719]">{sermon.title}</span></div></td>
                  <td className="px-4 py-3.5 text-[11px] text-[#766b5d]">{sermon.speaker}</td>
                  <td className="px-4 py-3.5 text-[11px] text-[#766b5d]">{sermon.series}</td>
                  <td className="px-4 py-3.5 text-[11px] text-[#766b5d]">{sermon.date}</td>
                  <td className="px-4 py-3.5"><span className={`rounded-full px-2 py-1 text-[9px] font-medium ${sermon.status === "Published" ? "bg-[#edf3e8] text-[#66744e]" : "bg-[#f3ece1] text-[#8b5a2b]"}`}>{sermon.status}</span></td>
                  <td className="px-4"><button className="text-[#766b5d]"><MoreHorizontal size={15} /></button></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
