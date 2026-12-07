import type { Metadata } from "next";
import { LandingFeatures } from "@/components/landing/landing-features";
import { LandingGiving } from "@/components/landing/landing-giving";
import { LandingHero } from "@/components/landing/landing-hero";
import { LandingTemplates } from "@/components/landing/landing-templates";
import { LandingCallToAction, LandingFooter, LandingSteps } from "@/components/landing/landing-steps";

export const metadata: Metadata = {
  title: "ChurchFlow — Church websites with online giving",
  description:
    "Build your church website from a template, edit it by clicking on the page, keep sermons and events up to date, and receive tithes and offerings online through Paystack.",
};

export default function Home() {
  return (
    <div className={`overflow-x-clip bg-[#fbf8f4] selection:bg-[#f2a65a] selection:text-[#1b120c]`}>
      <main>
        <LandingHero />
        <LandingFeatures />
        <LandingTemplates />
        <LandingGiving />
        <LandingSteps />
        <LandingCallToAction />
      </main>
      <LandingFooter />
    </div>
  );
}
