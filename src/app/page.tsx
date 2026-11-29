import { Boot } from "@/components/Boot";
import { Circuit } from "@/components/Circuit";
import { Contact } from "@/components/Contact";
import { Cursor } from "@/components/Cursor";
import { Experience } from "@/components/Experience";
import { Expertise } from "@/components/Expertise";
import { Hero } from "@/components/Hero";
import { Magnetics } from "@/components/Magnetics";
import { Marquee } from "@/components/Marquee";
import { Providers } from "@/components/Providers";
import { ScrollReveals } from "@/components/ScrollReveals";
import { Topbar } from "@/components/Topbar";
import { Work } from "@/components/Work";

export default function Home() {
  return (
    <Providers>
      <ScrollReveals />
      <Magnetics />
      <Boot />
      <Circuit />
      <Topbar />
      <Cursor />
      <main>
        <Hero />
        <Marquee />
        <Work />
        <Expertise />
        <Experience />
        <Contact />
      </main>
    </Providers>
  );
}
