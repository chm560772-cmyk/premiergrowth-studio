"use client";

import React, { memo } from "react";
import { motion } from "framer-motion";
import dynamic from "next/dynamic";
import { Layout, Server, Database, Bot, Sparkles, Globe, Terminal } from "lucide-react";
import type { TimelineItem } from "@/components/ui/radial-orbital-timeline";

const RadialOrbitalTimeline = dynamic(
  () => import("@/components/ui/radial-orbital-timeline"),
  { ssr: false }
);

const SKILL_NODES: TimelineItem[] = [
  {
    id: 1,
    title: "Frontend Architecture",
    date: "React 19 · Next.js · TS",
    content: "Building high-performance, responsive web interfaces with Next.js App Router, React 19, TypeScript, and modern component systems. Obsessed with sub-second page loads and zero layout shift.",
    category: "Frontend",
    icon: Layout,
    relatedIds: [2, 5],
    status: "completed",
    energy: 96,
  },
  {
    id: 2,
    title: "Backend & REST APIs",
    date: "Python · Node.js · APIs",
    content: "Engineering scalable backend microservices, robust REST APIs, authentication flows, webhook architectures, and cloud server setups with Node.js and Python.",
    category: "Backend",
    icon: Server,
    relatedIds: [1, 3, 4],
    status: "completed",
    energy: 94,
  },
  {
    id: 3,
    title: "Database Engineering",
    date: "PostgreSQL · Prisma · MySQL",
    content: "Architecting reliable relational data models with PostgreSQL, MySQL, SQLite, and Prisma ORM. Efficient schema design, indexing, migrations, and low-latency query handling.",
    category: "Database",
    icon: Database,
    relatedIds: [2, 4],
    status: "completed",
    energy: 92,
  },
  {
    id: 4,
    title: "Python Automation",
    date: "Scraping · Bots · Scripts",
    content: "Automated ETL data scrapers, background scheduling jobs, custom Discord/Telegram workflow bots, and script suites that eliminate repetitive operational bottlenecks.",
    category: "Automation",
    icon: Bot,
    relatedIds: [2, 3],
    status: "completed",
    energy: 98,
  },
  {
    id: 5,
    title: "Interactive 3D & Motion",
    date: "Three.js · GSAP · WebGL",
    content: "Immersive WebGL particle engines, Three.js 3D models, GSAP scroll triggers, and Framer Motion micro-interactions that elevate standard layouts into unforgettable brand experiences.",
    category: "Creative Tech",
    icon: Sparkles,
    relatedIds: [1, 6],
    status: "in-progress",
    energy: 88,
  },
  {
    id: 6,
    title: "DevOps & Cloud Delivery",
    date: "Docker · Linux · CI/CD",
    content: "Automated continuous delivery, Docker containerization, DNS configuration, and performance profiling to ensure zero-downtime production rollouts.",
    category: "Infrastructure",
    icon: Globe,
    relatedIds: [1, 2],
    status: "completed",
    energy: 90,
  },
];

const container = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };
const item = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.8, ease: [0.22, 1, 0.36, 1] } } };

export const Expertise = memo(function Expertise() {
  return (
    <section id="expertise" className="py-20 sm:py-28 px-4 sm:px-6 lg:px-8 transition-colors" style={{ background: "var(--section-bg)", backdropFilter: "blur(4px)", color: "var(--section-fg)" }}>
      <div className="mx-auto max-w-6xl">
        <motion.div variants={container} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-120px" }}>
          <motion.div variants={item} className="mb-4">
            <span className="pt-hand text-xl pt-pen">// 02 · Expertise</span>
          </motion.div>
          
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <motion.h2 variants={item} className="pt-serif text-4xl sm:text-6xl font-normal tracking-tight text-balance leading-[1.08] max-w-2xl" style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}>
                My technical<br /><span className="pt-pen">skill set.</span>
              </motion.h2>
              <motion.p variants={item} className="mt-4 text-base sm:text-lg leading-relaxed max-w-xl opacity-75">
                An interactive orbital matrix of core competencies — spanning frontend architecture, backend scale, database systems, and automation.
              </motion.p>
            </div>

            {/* Quick Skill Category Badges */}
            <motion.div variants={item} className="flex flex-wrap gap-2 md:max-w-md md:justify-end">
              {["Full-Stack Next.js", "Python Automation", "PostgreSQL", "Interactive Three.js", "Cloud Delivery"].map((tag) => (
                <span
                  key={tag}
                  className="inline-flex items-center gap-1.5 rounded-full border border-foreground/15 dark:border-white/15 bg-card/60 dark:bg-white/5 px-3 py-1 text-xs font-mono backdrop-blur-sm"
                >
                  <span className="size-1.5 rounded-full bg-primary" />
                  {tag}
                </span>
              ))}
            </motion.div>
          </div>

          {/* Radial Orbital Timeline Component */}
          <motion.div variants={item} className="w-full">
            <RadialOrbitalTimeline timelineData={SKILL_NODES} />
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
});

Expertise.displayName = "Expertise";
