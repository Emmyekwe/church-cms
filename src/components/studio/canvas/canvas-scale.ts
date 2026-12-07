"use client";

import { createContext, useContext, type CSSProperties } from "react";

/** The preview's current zoom, so studio controls drawn inside it can stay a constant on-screen size. */
export const CanvasScaleContext = createContext(1);

/** Style that cancels the preview's zoom for a control anchored at `origin`. */
export function useCounterScale(origin: string): CSSProperties {
  const scale = useContext(CanvasScaleContext);
  return { transform: `scale(${1 / scale})`, transformOrigin: origin };
}
