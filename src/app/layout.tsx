import type { Metadata, Viewport } from "next";
import { Inter_Tight, JetBrains_Mono, Plus_Jakarta_Sans } from "next/font/google";
import { portfolio } from "@/content";
import "./globals.css";

// Three variable fonts, all with Vietnamese glyphs: a tight grotesk for display, a geometric sans
// for reading, and a mono for every label, readout and line of code.
const display = Inter_Tight({ subsets: ["latin", "vietnamese"], variable: "--nf-display" });
const sans = Plus_Jakarta_Sans({ subsets: ["latin", "vietnamese"], variable: "--nf-sans" });
const mono = JetBrains_Mono({ subsets: ["latin", "vietnamese"], variable: "--nf-mono" });

/**
 * Runs before first paint. `data-js` lets the CSS hide things that JS will animate in; `data-boot`
 * shows the boot screen (components/Boot.tsx) — once per session, and never with reduced motion.
 * Failsafe: if the app still hasn't started after 6 s (a script failed to load), drop the boot
 * screen and un-hide everything, so the page is never stuck behind it.
 */
const BOOT_GATE = `(function(){var d=document.documentElement;d.setAttribute("data-js","");setTimeout(function(){d.removeAttribute("data-boot");if(!d.hasAttribute("data-reveals"))d.removeAttribute("data-js")},6000);try{if(sessionStorage.getItem("nx-booted")||matchMedia("(prefers-reduced-motion: reduce)").matches)return;d.setAttribute("data-boot","")}catch(e){}})()`;

export const metadata: Metadata = {
  title: portfolio.meta.title,
  description: portfolio.meta.description,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#0a0a08",
  colorScheme: "dark",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-scroll-behavior: keep smooth anchor scrolling, but let route changes jump instantly.
    // suppressHydrationWarning: the inline script adds attributes to <html> before React hydrates.
    <html
      lang={portfolio.meta.lang}
      data-scroll-behavior="smooth"
      className={`${display.variable} ${sans.variable} ${mono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: BOOT_GATE }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
