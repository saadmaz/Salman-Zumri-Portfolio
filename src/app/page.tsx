import * as icons from "simple-icons";
import type { SimpleIcon } from "simple-icons";
import { About } from "@/components/About";
import { Experience } from "@/components/Experience";
import { Footer } from "@/components/Footer";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { Loader } from "@/components/Loader";
import { Sharing } from "@/components/Sharing";
import { Skills } from "@/components/Skills";
import { Socials } from "@/components/Socials";
import { Work } from "@/components/Work";
import { skills } from "@/data/site";

const library = icons as unknown as Record<string, SimpleIcon | undefined>;

// Resolved on the server so the full icon set never reaches the browser.
const skillCards = skills.map(({ name, group, icon }) => ({
  name,
  group,
  path: library[icon]?.path ?? null,
  color: `#${library[icon]?.hex ?? "111111"}`,
}));

export default function Home() {
  return (
    <>
      <Loader />
      <Header />
      <main>
        <Hero />
        <Work />
        <Skills skills={skillCards} />
        <About />
        <Experience />
        <Sharing />
        <Socials />
      </main>
      <Footer />
    </>
  );
}
