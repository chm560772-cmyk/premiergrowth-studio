"use client";

import { motion } from "framer-motion";

const container = {
  hidden: {},
  show: { transition: { staggerChildren: 0.12, delayChildren: 0.3 } },
};
const item = {
  hidden: { opacity: 0, y: 28 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.9, ease: [0.22, 1, 0.36, 1] },
  },
};

export function Hero() {
  return (
    <section
      id="top"
      className="relative min-h-screen flex flex-col items-center justify-center px-4 sm:px-6 lg:px-8"
    >
      <motion.div
        variants={container}
        initial="hidden"
        animate="show"
        className="mx-auto max-w-5xl w-full text-center"
      >
        {/* eyebrow */}
        <motion.div variants={item} className="flex justify-center mb-8">
          <span className="inline-flex items-center gap-2 rounded-full glass-panel px-4 py-1.5 text-xs font-mono uppercase tracking-widest text-ice">
            <span className="relative flex h-1.5 w-1.5">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-ice opacity-60" />
              <span className="relative inline-flex h-1.5 w-1.5 rounded-full bg-ice" />
            </span>
            Available for work
          </span>
        </motion.div>

        {/* Brand name */}
        <motion.h1
          variants={item}
          className="font-display font-semibold tracking-tight text-balance text-6xl sm:text-8xl lg:text-[10rem] leading-[0.9] text-shadow-glow"
        >
          <span className="gradient-ice">premiergrowth</span>
        </motion.h1>

        {/* Tagline */}
        <motion.p
          variants={item}
          className="mt-6 font-display font-medium text-2xl sm:text-4xl lg:text-5xl tracking-tight text-foreground text-balance"
        >
          Building Digital Experiences.
        </motion.p>

        {/* Roles */}
        <motion.p
          variants={item}
          className="mt-6 font-mono text-xs sm:text-sm uppercase tracking-[0.3em] text-muted-foreground text-balance"
        >
          Full-Stack Developer&nbsp;&nbsp;·&nbsp;&nbsp;Python Developer&nbsp;&nbsp;·&nbsp;&nbsp;Software Engineer
        </motion.p>

        {/* CTAs */}
        <motion.div
          variants={item}
          className="mt-12 flex flex-col sm:flex-row items-center justify-center gap-3"
        >
          <a
            href="#work"
            className="group inline-flex items-center gap-2 rounded-full bg-ice px-6 py-3.5 text-sm font-semibold text-accent-foreground hover:bg-frost transition-all glow-ice"
          >
            View Projects
            <svg
              className="h-4 w-4 transition-transform group-hover:translate-x-0.5"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth={2}
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
            </svg>
          </a>
          <a
            href="#contact"
            className="inline-flex items-center gap-2 rounded-full glass-panel px-6 py-3.5 text-sm font-semibold text-foreground hover:bg-white/10 transition-colors"
          >
            Start a Project
          </a>
        </motion.div>
      </motion.div>

      {/* Scroll indicator */}
      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ delay: 1.6, duration: 1 }}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 flex flex-col items-center gap-2"
      >
        <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
          Scroll
        </span>
        <div className="relative h-10 w-px bg-gradient-to-b from-ice/60 to-transparent overflow-hidden">
          <motion.div
            className="absolute top-0 left-0 h-3 w-px bg-ice"
            animate={{ y: [0, 40, 0] }}
            transition={{ duration: 2, repeat: Infinity, ease: "easeInOut" }}
          />
        </div>
      </motion.div>
    </section>
  );
}
