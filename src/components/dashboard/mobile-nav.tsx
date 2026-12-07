"use client";

import { AnimatePresence, motion } from "motion/react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { createPortal } from "react-dom";
import { Menu, X } from "lucide-react";
import { ARCHITECTURAL_EASE } from "@/components/motion/primitives";
import { DashboardNavLinks } from "@/components/dashboard/nav-links";
import { useWorkspace } from "@/components/dashboard/workspace-context";

const noSubscription = () => () => {};

/** Slide-in navigation drawer for viewports where the fixed sidebar is hidden. */
export function MobileNav() {
  const [open, setOpen] = useState(false);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const { church } = useWorkspace();
  // False during server render and hydration, true afterwards: the portal target only exists in the browser.
  const mounted = useSyncExternalStore(noSubscription, () => true, () => false);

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
        className="flex size-9 shrink-0 items-center justify-center rounded-full border border-[#e8ded1] bg-white text-[#1b120c] lg:hidden"
      >
        <Menu size={17} aria-hidden="true" />
        <span className="sr-only">Open navigation</span>
      </button>

      {/* Portalled to <body>: the sticky header's backdrop blur would otherwise become the drawer's containing block. */}
      {mounted && createPortal(
      <AnimatePresence>
        {open && (
          <motion.div
            className="fixed inset-0 z-50 bg-[#120b07]/45 lg:hidden"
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
              className="flex h-full w-[min(280px,85vw)] flex-col bg-[#1b120c] text-white"
            >
              <div className="flex h-[72px] items-center justify-between border-b border-white/10 px-5">
                <div className="min-w-0">
                  <p className="font-[family-name:var(--font-display)] text-[17px] font-semibold tracking-[-0.03em]">churchflow</p>
                  {church && <p className="mt-0.5 truncate text-[12px] text-white/55">{church.name}</p>}
                </div>
                <button
                  ref={closeButtonRef}
                  type="button"
                  onClick={() => setOpen(false)}
                  className="flex size-9 items-center justify-center rounded-lg text-white/70 hover:bg-white/10"
                >
                  <X size={17} aria-hidden="true" />
                  <span className="sr-only">Close navigation</span>
                </button>
              </div>
              <DashboardNavLinks layoutId="dashboard-mobile-navigation" onNavigate={() => setOpen(false)} />
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>,
        document.body,
      )}
    </>
  );
}
