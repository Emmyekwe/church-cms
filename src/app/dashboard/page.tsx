"use client";

import { motion } from "motion/react";
import Link from "next/link";
import { ArrowRight, CalendarDays, Eye, Mic2, MousePointerClick } from "lucide-react";
import { useChurchName } from "@/components/dashboard/workspace-context";

export default function DashboardPage() {
  const ease = [0.22, 1, 0.36, 1] as const;
  const churchName = useChurchName();

  return (
    <div className="mx-auto max-w-[1180px] p-5 sm:p-8">
      <div className="mb-7 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-[11px] font-semibold uppercase tracking-[0.15em] text-[#a06b3b]">Today</p>
          <p className="mt-2 text-sm text-[#766b5d]">Here&apos;s what&apos;s happening at {churchName}.</p>
        </div>
        <Link href="/dashboard/studio" className="inline-flex h-10 items-center gap-2 rounded-lg bg-[#4a2e1b] px-4 text-xs font-medium text-white hover:bg-[#684329]">
          Open website editor
          <ArrowRight size={14} />
        </Link>
      </div>

      <motion.div
        className="grid gap-3 sm:grid-cols-2 xl:grid-cols-4"
        initial="hidden"
        animate="visible"
        variants={{ hidden: {}, visible: { transition: { staggerChildren: 0.05 } } }}
      >
        {[
          { label: "Website views", value: "2,841", change: "+12.4%", icon: Eye },
          { label: "Sermon plays", value: "1,206", change: "+8.1%", icon: Mic2 },
          { label: "Event RSVPs", value: "184", change: "+21.3%", icon: CalendarDays },
          { label: "Giving visits", value: "426", change: "+5.7%", icon: MousePointerClick },
        ].map(({ label, value, change, icon: Icon }) => (
          <motion.article
            key={label}
            variants={{ hidden: { opacity: 0, y: 12 }, visible: { opacity: 1, y: 0, transition: { duration: 0.35, ease } } }}
            whileHover={{ y: -2 }}
            className="rounded-xl border border-[#e2d7c5] bg-white p-5 shadow-[0_8px_30px_rgb(74,46,27,0.06)]"
          >
            <div className="flex items-center justify-between">
              <span className="flex size-9 items-center justify-center rounded-lg bg-[#f3ece1] text-[#8b5a2b]"><Icon size={17} /></span>
              <span className="rounded-full bg-[#edf3e8] px-2 py-1 text-[9px] font-semibold text-[#66744e]">{change}</span>
            </div>
            <p className="mt-5 text-[11px] text-[#766b5d]">{label}</p>
            <p className="mt-1 text-2xl font-semibold tracking-[-0.04em] text-[#392719]">{value}</p>
          </motion.article>
        ))}
      </motion.div>

      <div className="mt-5 grid gap-5 xl:grid-cols-[1.45fr_0.55fr]">
        <section className="overflow-hidden rounded-xl border border-[#e2d7c5] bg-white">
          <div className="flex items-center justify-between border-b border-[#eee6da] px-5 py-4">
            <div>
              <h2 className="text-sm font-semibold text-[#392719]">Recent sermons</h2>
              <p className="mt-1 text-[10px] text-[#766b5d]">Your latest published messages</p>
            </div>
            <Link href="/dashboard/sermons" className="text-[11px] font-medium text-[#8b5a2b]">View all</Link>
          </div>
          {[
            ["A Place at the Table", "Pastor Michael Reed", "Nov 24"],
            ["Rooted in Hope", "Pastor Sarah Lin", "Nov 17"],
            ["Faith for the Unseen", "Rev. Daniel Kim", "Nov 10"],
          ].map(([title, speaker, date], i) => (
            <div className="flex items-center gap-3 border-b border-[#f1ebdf] px-5 py-3.5 last:border-0" key={title}>
              <span className="flex size-10 items-center justify-center rounded-lg bg-[#d8c3a6] text-[10px] font-semibold text-[#4a2e1b]">0{i + 1}</span>
              <div className="min-w-0 flex-1">
                <p className="truncate text-[12px] font-semibold text-[#392719]">{title}</p>
                <p className="mt-1 text-[10px] text-[#766b5d]">{speaker}</p>
              </div>
              <p className="text-[10px] text-[#766b5d]">{date}</p>
              <span className="rounded-full bg-[#edf3e8] px-2 py-1 text-[9px] font-medium text-[#66744e]">Published</span>
            </div>
          ))}
        </section>

        <section className="rounded-xl border border-[#e2d7c5] bg-[#4a2e1b] p-5 text-[#fffaf3]">
          <p className="text-[10px] font-semibold uppercase tracking-[0.14em] text-[#d9c6b1]">This Sunday</p>
          <h2 className="mt-3 font-editorial text-2xl leading-tight">Welcome to worship</h2>
          <div className="mt-5 space-y-3 border-t border-white/10 pt-4">
            <div className="flex justify-between text-xs"><span className="text-[#d9c6b1]">First service</span><strong>9:00 AM</strong></div>
            <div className="flex justify-between text-xs"><span className="text-[#d9c6b1]">Second service</span><strong>11:00 AM</strong></div>
            <div className="flex justify-between text-xs"><span className="text-[#d9c6b1]">Sunday school</span><strong>10:00 AM</strong></div>
          </div>
          <Link href="/dashboard/events" className="mt-6 flex h-9 items-center justify-center gap-2 rounded-lg bg-[#fffaf3] text-[11px] font-semibold text-[#4a2e1b]">
            Manage services <ArrowRight size={13} />
          </Link>
        </section>
      </div>
    </div>
  );
}
