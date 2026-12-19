import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import { portfolio } from "@/content";
import "./globals.css";

// One face for everything: Inter, variable weight plus the optical-size axis (large headings get the
// tighter display cut automatically), with the full Vietnamese set.
const sans = Inter({
  subsets: ["latin", "vietnamese"],
  axes: ["opsz"],
  variable: "--nf-sans",
});

/**
 * Runs before first paint: `data-js` lets the CSS hide what will fade in as it scrolls into view.
 * Failsafe: if the app still hasn't started after 6 s (a script failed to load), un-hide it all,
 * so nothing stays invisible.
 */
const REVEAL_GATE = `(function(){var d=document.documentElement;d.setAttribute("data-js","");setTimeout(function(){if(!d.hasAttribute("data-reveals"))d.removeAttribute("data-js")},6000)})()`;

export const metadata: Metadata = {
  title: portfolio.meta.title,
  description: portfolio.meta.description,
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#ffffff",
  colorScheme: "light",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    // data-scroll-behavior: keep smooth anchor scrolling, but let route changes jump instantly.
    // suppressHydrationWarning: the inline script adds an attribute to <html> before React hydrates.
    <html lang={portfolio.meta.lang} data-scroll-behavior="smooth" className={sans.variable} suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: REVEAL_GATE }} />
      </head>
      <body>{children}</body>
    </html>
  );
}
