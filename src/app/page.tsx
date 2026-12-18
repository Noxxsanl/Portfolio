import { About } from "@/components/About";
import { Boot } from "@/components/Boot";
import { Circuit } from "@/components/Circuit";
import { Contact } from "@/components/Contact";
import { Cursor } from "@/components/Cursor";
import { Education } from "@/components/Education";
import { Experience } from "@/components/Experience";
import { Expertise } from "@/components/Expertise";
import { Hero } from "@/components/Hero";
import { Magnetics } from "@/components/Magnetics";
import { Marquee } from "@/components/Marquee";
import { Notes } from "@/components/Notes";
import { Providers } from "@/components/Providers";
import { ScrollReveals } from "@/components/ScrollReveals";
import { Topbar } from "@/components/Topbar";
import { Work } from "@/components/Work";

/** The whole portfolio. Every word on it comes from src/content (portfolio.json + ui.ts). */
export default function Home() {
  return (
    <Providers>
      <ScrollReveals />
      <Magnetics />
      <Boot />
      <Circuit />
      <Topbar />
      <Cursor />
      <main id="main">
        <Hero />
        <Marquee />
        <About />
        <Work />
        <Expertise />
        <Experience />
        <Education />
        <Notes />
        <Contact />
      </main>
    </Providers>
  );
}
