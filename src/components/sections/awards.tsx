"use client";

import { motion } from "framer-motion";
import { Trophy, Sparkles, ShieldCheck, Flame } from "lucide-react";
import { AwardBadge } from "@/components/ui/award-badge";
import { Awards } from "@/components/ui/award";
import { Stamp } from "@/components/ui/stamp";

const smoothEase = [0.25, 0.1, 0.25, 1] as const;

export function AwardsSection() {
  return (
    <section
      id="awards"
      className="relative w-full py-20 px-4 sm:px-6 lg:px-8 overflow-hidden transition-colors duration-300"
      style={{
        background: "var(--section-bg)",
        color: "var(--section-fg)",
      }}
    >
      <div className="relative mx-auto max-w-6xl">
        {/* Header */}
        <div className="flex flex-col items-center text-center gap-3 mb-14">
          <motion.div
            initial={{ opacity: 0, y: -10 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.7, ease: smoothEase }}
            className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-primary/10 border border-primary/25"
          >
            <Trophy className="w-3.5 h-3.5 text-primary" />
            <span className="text-xs font-mono font-medium tracking-wider text-primary">
              // 06 · RECOGNITION & HONORS
            </span>
          </motion.div>

          <motion.h2
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.1, ease: smoothEase }}
            className="text-3xl sm:text-4xl lg:text-5xl font-normal tracking-tight text-zinc-900 dark:text-white leading-tight"
            style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}
          >
            Award-Winning Craftsmanship.
          </motion.h2>

          <motion.p
            initial={{ opacity: 0, y: 12 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.2, ease: smoothEase }}
            className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 max-w-xl leading-relaxed"
          >
            Recognized across developer platforms for exceptional user experience, high-performance web architecture, and full-stack software innovation.
          </motion.p>
        </div>

        {/* Awards Showcase Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">
          
          {/* Left: Laurel Wreath & Serrated Excellence Stamp */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.15, ease: smoothEase }}
            className="lg:col-span-6 flex flex-col justify-between gap-6 p-6 sm:p-8 rounded-3xl border border-zinc-200/90 dark:border-white/10 bg-white/70 dark:bg-zinc-900/60 backdrop-blur-md shadow-xs"
          >
            <div className="flex items-center justify-between border-b border-zinc-200/60 dark:border-white/10 pb-4">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold tracking-wider uppercase text-zinc-700 dark:text-zinc-300">
                <ShieldCheck className="w-4 h-4 text-emerald-500" />
                <span>Verified Industry Honors</span>
              </div>
              <span className="text-[11px] font-mono text-primary bg-primary/10 px-2 py-0.5 rounded-md border border-primary/20">
                Top 1% Rated
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center justify-items-center py-2">
              {/* Laurel Wreath Award */}
              <div className="w-full flex items-center justify-center">
                <Awards
                  variant="award"
                  level="platinum"
                  title="Best Engineering"
                  subtitle="Modern Web & Software Excellence"
                  recipient="premiergrowth"
                  date="Annual Honors 2025"
                  className="w-full max-w-[270px] border-none bg-transparent shadow-none p-2"
                />
              </div>

              {/* Serrated Stamp */}
              <div className="w-full flex items-center justify-center">
                <Stamp
                  title="EXCELLENCE AWARD"
                  subtitle="OUTSTANDING PERFORMANCE"
                  recipient="premiergrowth"
                  date="Verified Quality 2025"
                  className="scale-95 sm:scale-100"
                />
              </div>
            </div>

            <div className="flex items-center justify-between text-xs font-mono text-zinc-500 dark:text-zinc-400 pt-3 border-t border-zinc-200/60 dark:border-white/10">
              <span className="flex items-center gap-1.5">
                <Sparkles className="w-3.5 h-3.5 text-primary" />
                Engineering Standard
              </span>
              <span>100% Client Satisfaction</span>
            </div>
          </motion.div>

          {/* Right: 3D Holographic Product Hunt Award Badges */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.8, delay: 0.25, ease: smoothEase }}
            className="lg:col-span-6 flex flex-col justify-between gap-6 p-6 sm:p-8 rounded-3xl border border-zinc-200/90 dark:border-white/10 bg-white/70 dark:bg-zinc-900/60 backdrop-blur-md shadow-xs"
          >
            <div className="flex items-center justify-between border-b border-zinc-200/60 dark:border-white/10 pb-4">
              <div className="flex items-center gap-2 text-xs font-mono font-semibold tracking-wider uppercase text-zinc-700 dark:text-zinc-300">
                <Flame className="w-4 h-4 text-amber-500" />
                <span>Product Hunt Accolades</span>
              </div>
              <span className="text-[11px] font-mono text-amber-600 dark:text-amber-400 bg-amber-500/10 px-2 py-0.5 rounded-md border border-amber-500/20">
                Interactive 3D Tilt
              </span>
            </div>

            {/* Badges Stack */}
            <div className="flex flex-col items-center justify-center gap-3.5 py-1">
              <AwardBadge
                type="product-of-the-day"
                place={1}
                className="hover:scale-[1.02] transition-transform"
              />
              <AwardBadge
                type="golden-kitty"
                className="hover:scale-[1.02] transition-transform"
              />
              <AwardBadge
                type="product-of-the-month"
                place={2}
                className="hover:scale-[1.02] transition-transform"
              />
            </div>

            <div className="text-center text-[11px] font-mono text-zinc-500 dark:text-zinc-400 pt-3 border-t border-zinc-200/60 dark:border-white/10">
              Hover cursor over badges to experience real-time holographic reflections
            </div>
          </motion.div>

        </div>
      </div>
    </section>
  );
}

export default AwardsSection;
