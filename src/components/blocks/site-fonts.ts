import {
  Cormorant_Garamond, DM_Sans, EB_Garamond, Fraunces, Inter, Libre_Baskerville, Merriweather,
  Montserrat, Nunito, Outfit, Playfair_Display, Source_Serif_4,
} from "next/font/google";

/*
 * Extra fonts for church sites. Lora and Plus Jakarta Sans come from the root layout.
 * `preload: false` keeps them off pages that do not use them; browsers only download
 * a font once text actually uses it. Each exposes `--site-font-{id}` (see FONTS in theme.ts).
 */
const playfair = Playfair_Display({ subsets: ["latin"], display: "swap", preload: false, variable: "--site-font-playfair" });
const fraunces = Fraunces({ subsets: ["latin"], display: "swap", preload: false, variable: "--site-font-fraunces" });
const garamond = EB_Garamond({ subsets: ["latin"], display: "swap", preload: false, variable: "--site-font-garamond" });
const cormorant = Cormorant_Garamond({ subsets: ["latin"], display: "swap", preload: false, variable: "--site-font-cormorant" });
const baskerville = Libre_Baskerville({ subsets: ["latin"], display: "swap", preload: false, variable: "--site-font-baskerville" });
const sourceSerif = Source_Serif_4({ subsets: ["latin"], display: "swap", preload: false, variable: "--site-font-source-serif" });
const merriweather = Merriweather({ subsets: ["latin"], display: "swap", preload: false, variable: "--site-font-merriweather" });
const inter = Inter({ subsets: ["latin"], display: "swap", preload: false, variable: "--site-font-inter" });
const dmSans = DM_Sans({ subsets: ["latin"], display: "swap", preload: false, variable: "--site-font-dm-sans" });
const montserrat = Montserrat({ subsets: ["latin"], display: "swap", preload: false, variable: "--site-font-montserrat" });
const nunito = Nunito({ subsets: ["latin"], display: "swap", preload: false, variable: "--site-font-nunito" });
const outfit = Outfit({ subsets: ["latin"], display: "swap", preload: false, variable: "--site-font-outfit" });

/** Class names that define every `--site-font-*` variable. Put on the site root (and the studio). */
export const SITE_FONT_CLASSES = [
  playfair, fraunces, garamond, cormorant, baskerville, sourceSerif, merriweather,
  inter, dmSans, montserrat, nunito, outfit,
].map((font) => font.variable).join(" ");
