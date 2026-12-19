import { About } from "@/components/About";
import { Contact } from "@/components/Contact";
import { Education } from "@/components/Education";
import { Experience } from "@/components/Experience";
import { Expertise } from "@/components/Expertise";
import { Hero } from "@/components/Hero";
import { Notes } from "@/components/Notes";
import { ScrollReveals } from "@/components/ScrollReveals";
import { Topbar } from "@/components/Topbar";
import { Work } from "@/components/Work";

/** The whole portfolio. Every word on it comes from src/content (portfolio.json + ui.ts). */
export default function Home() {
  return (
    <>
      <ScrollReveals />
      <Topbar />
      <main id="main">
        <Hero />
        <Work />
        <About />
        <Experience />
        <Expertise />
        <Education />
        <Notes />
        <Contact />
      </main>
    </>
  );
}
