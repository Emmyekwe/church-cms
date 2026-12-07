import type { Metadata } from "next";
import { Bricolage_Grotesque, Lora, Plus_Jakarta_Sans } from "next/font/google";
import { MotionProvider } from "@/components/motion/primitives";
import "./globals.css";

const uiFont = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-jakarta",
  display: "swap",
});

// Headings across the app and the landing page.
const displayFont = Bricolage_Grotesque({ subsets: ["latin"], variable: "--font-display", display: "swap" });

const editorialFont = Lora({
  subsets: ["latin"],
  style: ["normal", "italic"],
  variable: "--font-lora",
  display: "swap",
});

export const metadata: Metadata = {
  title: "ChurchFlow — Your church, beautifully online",
  description:
    "A thoughtful website builder and content home for churches and their communities.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="en" className={`${uiFont.variable} ${displayFont.variable} ${editorialFont.variable} h-full antialiased`}>
      <body className="min-h-full">
        <MotionProvider>{children}</MotionProvider>
      </body>
    </html>
  );
}
