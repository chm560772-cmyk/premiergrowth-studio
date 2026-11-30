"use client";

import dynamic from "next/dynamic";
import { useTheme } from "@/components/theme-provider";
import { useEffect } from "react";

const SculptureHero = dynamic(
  () => import("@/components/ui/liquid-sculpture-hero"),
  {
    ssr: false,
    loading: () => (
      <section
        className="relative min-h-[100svh] flex flex-col justify-end px-6 sm:px-12 pb-16 pt-28 bg-[#EBE9E5] dark:bg-[#111110] text-[#151514] dark:text-[#F1EFEA]"
        aria-label="Hero"
      >
        <div className="max-w-4xl">
          <p className="text-xs font-mono uppercase tracking-widest opacity-70 mb-3">
            Full-Stack Developer | Python Developer | Software Engineer
          </p>
          <h1
            className="text-5xl sm:text-7xl font-normal tracking-tight leading-[1.02] mb-4"
            style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}
          >
            Building Digital Experiences.
          </h1>
          <p className="text-sm sm:text-base opacity-80 max-w-xl leading-relaxed">
            We build modern websites, intelligent automation systems, and powerful software solutions — turning ideas into functional, beautiful, and scalable digital experiences.
          </p>
        </div>
      </section>
    ),
  }
);

export function HeroWrapper(props: React.ComponentProps<typeof SculptureHero>) {
  const { theme } = useTheme();

  // Sync the hero's internal theme by toggling its data-theme attribute
  useEffect(() => {
    const root = document.querySelector(".sh-root") as HTMLElement | null;
    if (root) {
      if (theme === "dark") {
        root.style.setProperty("--sh-bg", "#111110");
        root.style.setProperty("--sh-fg", "#F1EFEA");
      } else {
        root.style.setProperty("--sh-bg", "#EBE9E5");
        root.style.setProperty("--sh-fg", "#151514");
      }
    }
  }, [theme]);

  return <SculptureHero {...props} theme={theme} />;
}
