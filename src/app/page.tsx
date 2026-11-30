"use client";

import dynamic from "next/dynamic";
import { LoadingScreen } from "@/components/sections/loading-screen";
import { ThemeProvider } from "@/components/theme-provider";
import { ThemeToggle } from "@/components/theme-toggle";
import { About } from "@/components/sections/about";
import { Expertise } from "@/components/sections/expertise";
import { Projects } from "@/components/sections/projects";
import { Services } from "@/components/sections/services";
import { Testimonials } from "@/components/sections/testimonials";
import { FAQ } from "@/components/sections/faq";
import { AwardsSection } from "@/components/sections/awards";
import { Contact } from "@/components/sections/contact";
import { Footer } from "@/components/sections/footer";

import { HeroWrapper } from "@/components/hero-wrapper";

const GradientWave = dynamic(
  () => import("@/components/ui/gradient-wave").then((m) => m.GradientWave),
  { ssr: false, loading: () => null }
);

export default function Home() {
  return (
    <ThemeProvider>
      <LoadingScreen />

      {/* Global theme toggle — always visible, top-right */}
      <ThemeToggle />

      {/* Fixed gradient wave background */}
      <div className="fixed inset-0 -z-10 pointer-events-none">
        <GradientWave
          colors={["#7d84ef", "#ecebe7", "#b8bdf0", "#ecebe7", "#7d84ef", "#d4d2ee"]}
          isPlaying={true}
          noiseSpeed={0.00001}
          noiseFrequency={[0.0001, 0.0009]}
          deform={{ incline: 0.5, noiseAmp: 250, noiseFlow: 5 }}
        />
      </div>

      {/* Hero — Liquid Sculpture Hero */}
      <HeroWrapper
        brand="premiergrowth"
        src="/sculpture-light.webp"
        darkSrc="/sculpture-light.webp"
        mobileSrc="/sculpture-light.webp"
        mobileDarkSrc="/sculpture-light.webp"
        imageAlt="Abstract sculpture of interwoven metallic filaments and particles"
        imageBackground="#EAE9E7"
        navLinks={[
          { label: "About", href: "#about" },
          { label: "Expertise", href: "#expertise" },
          { label: "Services", href: "#services" },
          { label: "Work", href: "#work" },
          { label: "Reviews", href: "#testimonials" },
          { label: "Awards", href: "#awards" },
        ]}
        navCta={{ label: "Contact", href: "#contact" }}
        eyebrow="Full-Service Digital Agency · Web Development · AI Automation & SEO"
        headline="Building Digital Experiences."
        headlineAccent="Experiences."
        body="Premier Growth Studio is a creative digital agency and web development company building custom websites, SaaS platforms, AI automation systems, brand identities, and ROI-driven SEO & online marketing for businesses in the USA, UK, UAE, Pakistan, and worldwide."
        primaryCta={{ label: "Start a project", href: "#contact" }}
        secondaryCta={{ label: "View work", href: "#work" }}
        hint="Move across the form"
        background="#EBE9E5"
        darkBackground="#111110"
        textColor="#151514"
        accentColor="#7d84ef"
        headingFont="'Geist', 'Helvetica Neue', Arial, sans-serif"
        accentFont="'Instrument Serif', 'Times New Roman', serif"
        bodyFont="'Geist', 'Helvetica Neue', Arial, sans-serif"
        loadFonts={true}
        interactive={true}
        strength={1}
        radius={220}
        particleDensity={1}
        ambient={false}
        intro={false}
        streaks={true}
        restStyle="image"
        height="100svh"
        showNav={true}
        themeToggle={false}
        theme="light"
        backdropText="premiergrowth"
        showCredit={false}
      />

      {/* Sections */}
      <main className="flex-1 relative z-10">
        <About />
        <Expertise />
        <Services />
        <Projects />
        <Testimonials />
        <FAQ />
        <Contact />
        <AwardsSection />
      </main>
      <Footer />
    </ThemeProvider>
  );
}
