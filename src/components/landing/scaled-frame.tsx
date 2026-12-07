"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

/**
 * Shows `children` laid out at a fixed desktop width, shrunk to fit the frame's width.
 * The content is inert: a picture of a page, not something to click or tab into.
 */
export function ScaledFrame({ width = 1280, height = 880, children }: { width?: number; height?: number; children: ReactNode }) {
  const frame = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(0.3);

  useEffect(() => {
    const element = frame.current;
    if (!element) return;
    const observer = new ResizeObserver(([entry]) => setScale(entry.contentRect.width / width));
    observer.observe(element);
    return () => observer.disconnect();
  }, [width]);

  return (
    <div ref={frame} className="relative w-full overflow-hidden" style={{ aspectRatio: `${width} / ${height}` }}>
      <div inert aria-hidden="true" className="absolute left-0 top-0 origin-top-left select-none" style={{ width, transform: `scale(${scale})` }}>
        {children}
      </div>
    </div>
  );
}
