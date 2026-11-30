"use client";

import React, { memo, useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { motion, AnimatePresence } from "framer-motion";
import { X, CheckCircle2, Clock, ArrowUpRight, Layers, Sparkles } from "lucide-react";
import { type WorksWheelItem } from "@/components/ui/works-wheel";

const WorksWheel = dynamic(
  () => import("@/components/ui/works-wheel"),
  { ssr: false }
);

const WORKS: WorksWheelItem[] = [
  {
    title: "Website Development",
    image: "/newformcommunity.mp4",
    video: "/newformcommunity.mp4",
    tag: "// Bespoke Web Engineering",
    description:
      "High-performance responsive websites and conversion-focused web platforms developed with modern frameworks, silky smooth animations, and optimized SEO performance.",
    stats: "Live Production · 100% Responsive",
    href: "#website-development",
    timeline: "1 Day Delivery",
    techStack: ["Next.js 16", "React 19", "TypeScript", "Tailwind CSS", "Framer Motion"],
    challenge:
      "The client needed a luxury digital flagship capable of rendering fluid interactive motion at 60 FPS across mobile and desktop while achieving sub-second first contentful paint and strict SEO compliance.",
    solution:
      "Engineered a modular Next.js App Router architecture with GPU-composited animations, dynamic metadata generation, preloaded WebP textures, and edge-cached static routes.",
    outcomes: [
      "95+ Performance & 100 Technical SEO Score",
      "+120% spike in inbound user conversions post-launch",
      "Zero Cumulative Layout Shift (CLS 0.00)",
    ],
  },
  {
    title: "Mobile App Development",
    image: "/layers-showcase.mp4",
    video: "/layers-showcase.mp4",
    tag: "// iOS & Android Engineering",
    description:
      "Native and cross-platform mobile applications engineered with fluid gesture navigation, offline-first data sync, and intuitive user experiences that maximize retention.",
    stats: "60 FPS Native · App Store Ready",
    href: "#mobile-app-development",
    timeline: "4 Days Delivery",
    techStack: ["React Native", "TypeScript", "Expo", "REST APIs", "SQLite Sync"],
    challenge:
      "Delivering native-grade gesture physics and instant screen transitions while maintaining real-time data synchronization even on unstable mobile networks.",
    solution:
      "Built an offline-first local state layer backed by optimistic UI updates, native gesture handlers, and compressed binary payloads for minimal battery and bandwidth drain.",
    outcomes: [
      "Consistent 60 FPS animations on low-to-mid-tier devices",
      "Offline-first persistence with automatic conflict resolution",
      "Unified iOS & Android codebase reducing maintenance cost by 45%",
    ],
  },
  {
    title: "Software Development",
    image: "/digitalcornerworld.mp4",
    video: "/digitalcornerworld.mp4",
    tag: "// Full-Stack Systems & SaaS",
    description:
      "Robust enterprise software solutions, scalable backends, and custom automated tools engineered to streamline complex operations with verified 99.9% uptime.",
    stats: "High-Throughput · AES-256 Auth",
    href: "#software-development",
    timeline: "5 Days Delivery",
    techStack: ["Python", "FastAPI", "Node.js", "PostgreSQL", "Prisma ORM", "Docker"],
    challenge:
      "Manual data aggregation and fragmented legacy workflows were costing the operations team 25+ hours every week with high error rates.",
    solution:
      "Architected an automated Python pipeline and multi-tenant SaaS admin dashboard featuring role-based access control, scheduled ETL jobs, and real-time CSV/PDF export engines.",
    outcomes: [
      "120k+ records processed automatically with zero dropped jobs",
      "25+ hours/week saved through end-to-end workflow automation",
      "Verified 99.9% uptime with automated health checks & logging",
    ],
  },
  {
    title: "Brand Development & Full Growth",
    image: "/newform-brand.mp4",
    video: "/newform-brand.mp4",
    tag: "// Luxury Digital Branding",
    description:
      "End-to-end luxury brand identities, high-impact interactive 3D product showcases, and data-driven digital growth strategies engineered to scale brand prestige and revenue.",
    stats: "Verified Growth · Premium 3D Motion",
    href: "#brand-development",
    timeline: "3 Days Delivery",
    techStack: ["Three.js", "WebGL Shaders", "GSAP", "Next.js", "Schema.org SEO"],
    challenge:
      "Standing out in a saturated market where generic templates fail to communicate premium engineering quality or capture organic search traffic.",
    solution:
      "Crafted a custom WebGL visual identity paired with interactive 3D showcases, structured JSON-LD Schema markup, and conversion-focused copywriting.",
    outcomes: [
      "Memorable bespoke brand identity with interactive 3D craft",
      "Full search engine rich-snippet & social OpenGraph readiness",
      "Higher qualified lead quality and stronger brand authority",
    ],
  },
];

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } } };

export const Projects = memo(function Projects() {
  const [selectedWork, setSelectedWork] = useState<WorksWheelItem | null>(null);

  // Close modal on Escape and lock body scroll while open
  useEffect(() => {
    if (!selectedWork) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") setSelectedWork(null);
    };
    window.addEventListener("keydown", onKeyDown);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [selectedWork]);

  return (
    <section
      id="work"
      className="py-24 sm:py-32 px-4 sm:px-6 lg:px-8 transition-colors"
      style={{
        background: "var(--section-bg)",
        backdropFilter: "blur(4px)",
        color: "var(--section-fg)",
      }}
    >
      <div className="mx-auto max-w-6xl">
        <motion.div variants={container} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-120px" }}>
          
          {/* Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <motion.div variants={item} className="mb-4">
                <span className="pt-hand text-xl pt-pen">04 / Selected Work</span>
              </motion.div>
              <motion.h2
                variants={item}
                className="pt-serif text-4xl sm:text-6xl lg:text-7xl font-normal tracking-tight text-balance leading-[1.05] max-w-3xl"
                style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}
              >
                Projects in<br />
                <span className="pt-pen">progress.</span>
              </motion.h2>
              <motion.p
                variants={item}
                className="mt-6 text-base sm:text-lg leading-relaxed max-w-2xl opacity-80"
              >
                Turn the wheel or drag across the drum to browse through our 4 flagship client systems — click any card to inspect the full case study, tech stack, and outcomes.
              </motion.p>
            </div>

            <motion.div variants={item} className="flex items-center gap-3 self-start md:self-end">
              <div className="px-4 py-2 rounded-xl border border-foreground/15 dark:border-white/15 bg-card/60 dark:bg-white/5 backdrop-blur-sm text-xs font-mono">
                <span className="text-primary font-bold text-sm">4</span> Featured Projects
              </div>
              <div className="px-4 py-2 rounded-xl border border-foreground/15 dark:border-white/15 bg-card/60 dark:bg-white/5 backdrop-blur-sm text-xs font-mono">
                <span className="text-emerald-500 font-bold text-sm">3D Drum</span> Perspective
              </div>
            </motion.div>
          </div>

          {/* Interactive Works Wheel Arena */}
          <motion.div
            variants={item}
            className="w-full h-[580px] sm:h-[640px] md:h-[700px] relative overflow-hidden select-none bg-transparent"
          >
            <WorksWheel
              items={WORKS}
              label="Scroll Here"
              action="Case Study"
              onSelectItem={(work) => setSelectedWork(work)}
              className="bg-transparent"
            />
          </motion.div>

          <motion.div variants={item} className="mt-6 flex flex-wrap items-center justify-between gap-2 text-xs font-mono opacity-60 px-2">
            <span>Scroll or drag up/down to rotate wheel · Click a card for Case Study</span>
            <span>Click any project in the right-hand index to jump</span>
          </motion.div>

        </motion.div>
      </div>

      {/* Interactive Project Case Study Modal */}
      <AnimatePresence>
        {selectedWork && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => setSelectedWork(null)}
            className="fixed inset-0 z-50 flex items-center justify-center p-4 sm:p-6 bg-black/70 backdrop-blur-md"
            role="dialog"
            aria-modal="true"
            aria-labelledby="case-study-title"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.95, y: 18 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.95, y: 18 }}
              transition={{ duration: 0.35, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto rounded-3xl border border-foreground/15 dark:border-white/15 bg-background text-foreground shadow-2xl"
            >
              {/* Close Button */}
              <button
                type="button"
                onClick={() => setSelectedWork(null)}
                aria-label="Close case study modal"
                className="absolute top-4 right-4 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-foreground/15 dark:border-white/15 bg-background/80 backdrop-blur-md text-foreground hover:bg-foreground hover:text-background transition-colors cursor-pointer"
              >
                <X className="size-4" />
              </button>

              <div className="grid grid-cols-1 lg:grid-cols-12">
                {/* Left / Top Video Showcase */}
                <div className="lg:col-span-5 relative min-h-[240px] sm:min-h-[300px] lg:min-h-full bg-zinc-950 overflow-hidden">
                  {selectedWork.video || selectedWork.image.endsWith(".mp4") ? (
                    <video
                      src={selectedWork.video || selectedWork.image}
                      autoPlay
                      loop
                      muted
                      playsInline
                      className="absolute inset-0 size-full object-cover"
                    />
                  ) : (
                    <img
                      src={selectedWork.image}
                      alt={selectedWork.title}
                      className="absolute inset-0 size-full object-cover"
                    />
                  )}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/20 to-transparent pointer-events-none" />
                  <div className="absolute bottom-4 left-4 right-4 flex flex-wrap items-center gap-2">
                    {selectedWork.stats && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 border border-white/20 backdrop-blur-md text-[11px] font-mono text-white">
                        <span className="size-1.5 rounded-full bg-emerald-400 animate-pulse" />
                        {selectedWork.stats}
                      </span>
                    )}
                    {selectedWork.timeline && (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-black/70 border border-white/20 backdrop-blur-md text-[11px] font-mono text-zinc-200">
                        <Clock className="size-3 text-primary" />
                        {selectedWork.timeline}
                      </span>
                    )}
                  </div>
                </div>

                {/* Right / Bottom Case Study Content */}
                <div className="lg:col-span-7 p-6 sm:p-8 flex flex-col justify-between gap-6">
                  <div>
                    {selectedWork.tag && (
                      <div className="text-xs font-mono uppercase tracking-wider text-primary mb-2">
                        {selectedWork.tag}
                      </div>
                    )}
                    <h3
                      id="case-study-title"
                      className="text-2xl sm:text-3xl font-normal tracking-tight mb-3"
                      style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}
                    >
                      {selectedWork.title}
                    </h3>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-5">
                      {selectedWork.description}
                    </p>

                    {/* Challenge & Solution */}
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-5">
                      {selectedWork.challenge && (
                        <div className="p-3.5 rounded-2xl border border-foreground/10 dark:border-white/10 bg-muted/40">
                          <div className="text-[11px] font-mono uppercase tracking-wider text-primary mb-1.5 font-semibold">
                            The Challenge
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {selectedWork.challenge}
                          </p>
                        </div>
                      )}
                      {selectedWork.solution && (
                        <div className="p-3.5 rounded-2xl border border-foreground/10 dark:border-white/10 bg-muted/40">
                          <div className="text-[11px] font-mono uppercase tracking-wider text-emerald-500 mb-1.5 font-semibold">
                            Engineered Solution
                          </div>
                          <p className="text-xs text-muted-foreground leading-relaxed">
                            {selectedWork.solution}
                          </p>
                        </div>
                      )}
                    </div>

                    {/* Key Outcomes */}
                    {selectedWork.outcomes && selectedWork.outcomes.length > 0 && (
                      <div className="mb-5">
                        <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider opacity-70 mb-2.5">
                          <Sparkles className="size-3.5 text-primary" />
                          Verified Outcomes
                        </div>
                        <ul className="space-y-2">
                          {selectedWork.outcomes.map((outcome, idx) => (
                            <li key={idx} className="flex items-start gap-2 text-xs sm:text-sm">
                              <CheckCircle2 className="size-4 text-emerald-500 shrink-0 mt-0.5" />
                              <span>{outcome}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}

                    {/* Tech Stack */}
                    {selectedWork.techStack && selectedWork.techStack.length > 0 && (
                      <div>
                        <div className="flex items-center gap-1.5 text-xs font-mono uppercase tracking-wider opacity-70 mb-2">
                          <Layers className="size-3.5 text-primary" />
                          Architecture & Stack
                        </div>
                        <div className="flex flex-wrap gap-1.5">
                          {selectedWork.techStack.map((tech) => (
                            <span
                              key={tech}
                              className="px-2.5 py-1 rounded-full border border-foreground/15 dark:border-white/15 bg-card/60 dark:bg-white/5 text-[11px] font-mono"
                            >
                              {tech}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Modal Footer Actions */}
                  <div className="pt-4 border-t border-foreground/10 dark:border-white/10 flex flex-wrap items-center justify-between gap-3">
                    <a
                      href="#contact"
                      onClick={() => setSelectedWork(null)}
                      className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-foreground text-background text-xs sm:text-sm font-medium hover:opacity-90 transition-all shadow-sm"
                    >
                      <span>Start a Similar Project</span>
                      <ArrowUpRight className="size-4" />
                    </a>
                    <button
                      type="button"
                      onClick={() => setSelectedWork(null)}
                      className="px-4 py-2 rounded-full border border-foreground/15 dark:border-white/15 text-xs font-mono hover:bg-muted transition-colors cursor-pointer"
                    >
                      Close Preview
                    </button>
                  </div>
                </div>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
});

Projects.displayName = "Projects";
