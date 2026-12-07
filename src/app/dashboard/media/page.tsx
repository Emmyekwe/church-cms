import { Image as ImageIcon, Upload } from "lucide-react";

export default function MediaPage() {
  return (
    <div className="mx-auto max-w-[1180px] p-5 sm:p-8">
      <div className="flex items-end justify-between">
        <div><p className="text-[10px] font-semibold uppercase tracking-[0.15em] text-[#a06b3b]">Assets</p><p className="mt-2 text-sm text-[#766b5d]">Manage images, audio, and video</p></div>
        <button className="flex h-10 items-center gap-2 rounded-lg bg-[#4a2e1b] px-4 text-xs font-semibold text-white"><Upload size={14} />Upload media</button>
      </div>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {["Sunday Welcome", "Community Table", "Autumn Gathering", "Grace Youth"].map((name, index) => (
          <article key={name} className="overflow-hidden rounded-xl border border-[#e2d7c5] bg-white">
            <div className={`h-36 ${index % 2 ? "media-warm-alt" : "media-warm"}`} />
            <div className="flex items-center gap-2 px-3 py-3"><ImageIcon size={13} className="text-[#8b5a2b]" /><div className="min-w-0 flex-1"><p className="truncate text-[11px] font-semibold text-[#392719]">{name}.jpg</p><p className="mt-1 text-[9px] text-[#766b5d]">Nov {24-index}, 2026</p></div></div>
          </article>
        ))}
      </div>
    </div>
  );
}
