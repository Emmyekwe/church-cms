"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { Menu, X } from "lucide-react";
import { ARCHITECTURAL_EASE } from "@/components/motion/primitives";
import { DashboardNavLinks } from "@/components/dashboard/nav-links";
import { useWorkspace } from "@/components/dashboard/workspace-context";

/** Slide-in navigation drawer for viewports where the fixed sidebar is hidden. */
export function MobileNav() {
  const [open, setOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { church } = useWorkspace();

  useEffect(() => {
    if (!open) return;
    closeButtonRef.current?.focus();
    const trigger = triggerRef.current;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") setOpen(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      document.body.style.overflow = previousOverflow;
      trigger?.focus();
    };
  }, [open]);

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        onClick={() => setOpen(true)}
        aria-expanded={open}
        aria-controls="dashboard-mobile-nav"
        className="flex size-9 shrink-0 items-center justify-center rounded-lg border border-[#e2d7c5] bg-white text-[#4a2e1b] lg:hidden"
      >
        <Menu size={17} aria-hidden="true" />
        <span className="sr-only">Open navigation</span>
      </button>

      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 bg-[#24150c]/45 lg:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onMouseDown={(event) => { if (event.target === event.currentTarget) setOpen(false); }}
          >
            <motion.div
              id="dashboard-mobile-nav"
              role="dialog"
              aria-modal="true"
              aria-label="Dashboard navigation"
              initial={{ x: "-100%" }}
              animate={{ x: 0 }}
              exit={{ x: "-100%" }}
              transition={{ duration: 0.32, ease: ARCHITECTURAL_EASE }}
              className="flex h-full w-[min(280px,85vw)] flex-col bg-[#4a2e1b] text-[#fffaf3]"
            >
              <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-5">
                <div className="min-w-0">
                  <p className="text-[15px] font-semibold tracking-[-0.04em]">churchflow</p>
                  {church && <p className="mt-0.5 truncate text-[9px] uppercase tracking-[0.15em] text-[#d9c6b1]">{church.name}</p>}
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex size-9 items-center justify-center rounded-lg text-[#dfd2c1] hover:bg-white/10"
                >
                  <X size={17} aria-hidden="true" />
                  <span className="sr-only">Close navigation</span>
                </button>
              </div>
              <DashboardNavLinks layoutId="dashboard-mobile-navigation" onNavigate={() => setOpen(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
