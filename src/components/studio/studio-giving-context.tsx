"use client";

import { createContext, useContext } from "react";
import type { GivingContext } from "@/types/site";

const StudioGivingContext = createContext<GivingContext>({ siteSlug: "", online: false });

export const StudioGivingProvider = StudioGivingContext.Provider;

/** Whether the site being edited can take gifts online (payouts set up and Paystack connected). */
export function useStudioGiving() {
  return useContext(StudioGivingContext);
}
