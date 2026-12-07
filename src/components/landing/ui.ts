/**
 * Shared styles for the marketing landing page.
 * Palette: espresso night (#1b120c) for the hero and giving bands, warm off-white (#fbf8f4) for reading
 * sections, and one amber (#f2a65a) that marks actions and live moments. Headings use the display face
 * (--font-display, set on the page wrapper).
 */
export const pageWidth = "mx-auto w-full max-w-[1240px] px-5 sm:px-8 lg:px-12";

const focus = "focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[#f2a65a]";

/** Primary action on dark surfaces. */
export const amberCta = `inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#f2a65a] px-6 text-[15px] font-semibold text-[#1b120c] transition-[background-color,transform] hover:bg-[#f6b878] active:scale-[0.98] ${focus}`;
/** Secondary action on dark surfaces. */
export const ghostCtaDark = `inline-flex h-12 items-center justify-center gap-2 rounded-full border border-white/20 px-6 text-[15px] font-medium text-white transition-colors hover:bg-white/10 ${focus}`;
/** Primary action on light surfaces. */
export const darkCta = `inline-flex h-12 items-center justify-center gap-2 rounded-full bg-[#1b120c] px-6 text-[15px] font-semibold text-white transition-[background-color,transform] hover:bg-[#3a271a] active:scale-[0.98] ${focus}`;

export const displayHeading = "font-[family-name:var(--font-display)] font-semibold tracking-[-0.035em] text-balance";
export const sectionHeading = `${displayHeading} text-[clamp(2.1rem,4vw,3.4rem)] leading-[1.02]`;
export const bodyLarge = "text-[17px] leading-[1.65]";
