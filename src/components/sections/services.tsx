"use client";

import { useState, useEffect } from "react";
import dynamic from "next/dynamic";
import { motion } from "framer-motion";
import {
  Globe,
  Boxes,
  Smartphone,
  Bot,
  Palette,
  TrendingUp,
  Cloud,
  Wrench,
  ChevronLeft,
  ChevronRight,
  CheckCircle2,
} from "lucide-react";
import { useTheme } from "@/components/theme-provider";
import { SERVICE_CARDS } from "@/lib/service-cards";

const WarpCarousel = dynamic(
  () => import("@/components/ui/warp-carousel"),
  { ssr: false }
);

// All 8 detailed agency service categories for breakdown grid
const ALL_SERVICES = [
  {
    id: 0,
    icon: Globe,
    tag: "01 // Web",
    title: "Web Development",
    description: "As a web development agency, we deliver custom web development, business website development, and e-commerce website development built for sub-second speed and global scale.",
    highlights: ["Professional Website Design", "Custom & Business Websites", "E-Commerce Website Development"],
  },
  {
    id: 1,
    icon: Boxes,
    tag: "02 // Software",
    title: "Software & SaaS Development",
    description: "End-to-end custom software development from a dedicated SaaS development company — bespoke SaaS platforms, admin dashboards, REST/GraphQL APIs, and database systems.",
    highlights: ["SaaS Development & Dashboards", "Custom Software Development", "API & Database Systems"],
  },
  {
    id: 2,
    icon: Smartphone,
    tag: "03 // Mobile",
    title: "Mobile App Development",
    description: "Native-feel iOS and Android applications built with React Native and Flutter — smooth animations, offline sync, and store-ready.",
    highlights: ["iOS & Android (React Native)", "Push Notifications & Auth", "App Store & Play Store Launch"],
  },
  {
    id: 3,
    icon: Bot,
    tag: "04 // AI & Auto",
    title: "AI & Automation",
    description: "Custom AI solutions, AI automation services, AI chatbot development, and business process automation that eliminate repetitive manual tasks.",
    highlights: ["AI Chatbot Development & LLMs", "Business Process Automation", "Custom AI & Python Workflows"],
  },
  {
    id: 4,
    icon: Palette,
    tag: "05 // Design",
    title: "UI/UX & Branding Design",
    description: "A full-service branding agency and UI/UX design agency offering creative branding services, brand identity design, logo design services, and graphic design.",
    highlights: ["UI/UX Design & Figma Systems", "Brand Identity & Logo Design", "Creative Branding & Graphics"],
  },
  {
    id: 5,
    icon: TrendingUp,
    tag: "06 // Growth",
    title: "SEO & Digital Marketing",
    description: "Your business growth agency for technical SEO services, international SEO services, Google Ads management, Facebook Ads management, and Instagram marketing services.",
    highlights: ["Technical & International SEO", "Google & Facebook Ads Management", "Instagram & Social Marketing"],
  },
  {
    id: 6,
    icon: Cloud,
    tag: "07 // Cloud",
    title: "Cloud & DevOps",
    description: "Zero-downtime cloud deployments, Docker containerization, CI/CD pipelines, and edge CDN tuning for 99.9% reliability.",
    highlights: ["Docker & CI/CD Pipelines", "AWS, Vercel & Netlify Edge", "DNS, SSL & Performance Tuning"],
  },
  {
    id: 7,
    icon: Wrench,
    tag: "08 // Support",
    title: "Website Maintenance & Support",
    description: "Proactive monitoring, rapid bug fixing, Lighthouse 100 audits, and security patching to keep your digital products fast and safe.",
    highlights: ["Root-Cause Bug Fixing", "24h Priority Support", "Security & Dependency Updates"],
  },
];

const container = { hidden: {}, show: { transition: { staggerChildren: 0.05 } } };
const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } };

export function Services() {
  const { theme } = useTheme();
  const [mounted, setMounted] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);

  useEffect(() => {
    setMounted(true);
  }, []);

  const isDark = mounted && theme === "dark";
  const carouselBg = isDark ? "#161622" : "#ecebe7";

  return (
    <section
      id="services"
      className="py-24 sm:py-32 px-4 sm:px-6 lg:px-8 transition-colors"
      style={{
        background: "var(--section-bg)",
        backdropFilter: "blur(4px)",
        color: "var(--section-fg)",
      }}
    >
      <div className="mx-auto max-w-6xl">
        <motion.div variants={container} initial="hidden" whileInView="show" viewport={{ once: true, margin: "-120px" }}>
          
          {/* Section Heading Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-10">
            <div>
              <motion.div variants={item} className="mb-4">
                <span className="pt-hand text-xl pt-pen">03 / Services</span>
              </motion.div>
              <motion.h2
                variants={item}
                className="pt-serif text-4xl sm:text-6xl lg:text-7xl font-normal tracking-tight text-balance leading-[1.05] max-w-3xl"
                style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}
              >
                What I<br />
                <span className="pt-pen">build for you.</span>
              </motion.h2>
              <motion.p
                variants={item}
                className="mt-6 text-base sm:text-lg leading-relaxed max-w-2xl opacity-80"
              >
                Eight focused services covering the complete lifecycle of a digital product — swipe, drag, or click below to explore each capability in 3D.
              </motion.p>
            </div>

            {/* Quick Stats Summary */}
            <motion.div variants={item} className="flex items-center gap-3 self-start md:self-end">
              <div className="px-3.5 py-2 rounded-xl border border-foreground/15 dark:border-white/15 bg-card/60 dark:bg-white/5 backdrop-blur-sm text-xs font-mono">
                <span className="text-primary font-bold text-sm">8</span> Core Services
              </div>
              <div className="px-3.5 py-2 rounded-xl border border-foreground/15 dark:border-white/15 bg-card/60 dark:bg-white/5 backdrop-blur-sm text-xs font-mono">
                <span className="text-primary font-bold text-sm">100%</span> Custom Architecture
              </div>
            </motion.div>
          </div>

          {/* Interactive Filter Pills for all 8 Services */}
          <motion.div variants={item} className="mb-8 flex flex-wrap gap-2">
            {ALL_SERVICES.map((service) => (
              <button
                key={service.id}
                onClick={() => setActiveIndex(service.id)}
                className={`inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-xs font-mono transition-all duration-300 ${
                  activeIndex === service.id
                    ? "border-primary bg-primary/10 text-primary font-semibold shadow-sm scale-105"
                    : "border-foreground/15 dark:border-white/15 bg-card/60 dark:bg-white/5 opacity-70 hover:opacity-100"
                }`}
              >
                <span
                  className={`size-1.5 rounded-full ${
                    activeIndex === service.id ? "bg-primary animate-ping" : "bg-muted-foreground"
                  }`}
                />
                {service.title}
              </button>
            ))}
          </motion.div>

          {/* 3D Warp Carousel Component Arena */}
          <motion.div
            variants={item}
            className="relative w-full rounded-3xl overflow-hidden border shadow-2xl backdrop-blur-xl transition-all duration-500"
            style={{
              borderColor: isDark ? "rgba(255, 255, 255, 0.12)" : "rgba(36, 36, 38, 0.12)",
              background: carouselBg,
            }}
          >
            {/* Top Toolbar / Interactive Controls Header */}
            <div
              className="flex items-center justify-between px-6 py-4 border-b text-xs font-mono select-none"
              style={{
                borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(36, 36, 38, 0.08)",
              }}
            >
              <div className="flex items-center gap-2.5">
                <span className="size-2 rounded-full bg-primary animate-pulse" />
                <span className="tracking-wider uppercase opacity-80 font-medium">3D Cylindrical Warp Ring // 8 Services</span>
              </div>

              <div className="flex items-center gap-4">
                <span className="hidden sm:inline-block opacity-60">Drag sideways or swipe cards</span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => setActiveIndex((prev) => (prev - 1 + 8) % 8)}
                    className="p-1.5 rounded-lg border border-foreground/15 dark:border-white/15 hover:bg-foreground/5 dark:hover:bg-white/10 transition-colors"
                    aria-label="Previous card"
                  >
                    <ChevronLeft className="size-4" />
                  </button>
                  <button
                    onClick={() => setActiveIndex((prev) => (prev + 1) % 8)}
                    className="p-1.5 rounded-lg border border-foreground/15 dark:border-white/15 hover:bg-foreground/5 dark:hover:bg-white/10 transition-colors"
                    aria-label="Next card"
                  >
                    <ChevronRight className="size-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* The WebGL Canvas Warp Carousel */}
            <div className="w-full h-[460px] sm:h-[540px] md:h-[580px] relative">
              <WarpCarousel
                cards={SERVICE_CARDS}
                index={activeIndex}
                onIndexChange={setActiveIndex}
                background={carouselBg}
                autoplay={true}
                interval={4}
                warp={0.55}
                style={{
                  width: "100%",
                  height: "100%",
                }}
              />
            </div>

            {/* Active Card Bottom Indicator Bar */}
            <div
              className="px-6 py-3.5 border-t flex flex-wrap items-center justify-between gap-3 text-xs font-mono"
              style={{
                borderColor: isDark ? "rgba(255, 255, 255, 0.08)" : "rgba(36, 36, 38, 0.08)",
                background: isDark ? "rgba(22, 22, 34, 0.7)" : "rgba(236, 235, 231, 0.7)",
              }}
            >
              <div className="flex items-center gap-3">
                <span className="opacity-50">Active:</span>
                <span className="font-semibold text-primary">
                  {SERVICE_CARDS[activeIndex]?.title.replace("\n", " ")}
                </span>
                <span className="opacity-40">|</span>
                <span className="opacity-70">{SERVICE_CARDS[activeIndex]?.footer}</span>
              </div>

              <div className="flex items-center gap-1.5">
                {SERVICE_CARDS.map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => setActiveIndex(idx)}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      activeIndex === idx ? "w-6 bg-primary" : "w-1.5 bg-foreground/25 dark:bg-white/25 hover:bg-foreground/50"
                    }`}
                    aria-label={`Jump to card ${idx + 1}`}
                  />
                ))}
              </div>
            </div>
          </motion.div>

          {/* Detailed All 8 Services Breakdown Grid Below Ring */}
          <div className="mt-14">
            <div className="mb-6 flex items-center justify-between">
              <div>
                <h3
                  className="pt-serif text-2xl sm:text-3xl font-normal tracking-tight"
                  style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}
                >
                  Complete Service Capabilities
                </h3>
                <p className="text-sm opacity-70 mt-1">
                  Click any card to inspect and spin to it on the 3D ring above.
                </p>
              </div>
              <span className="text-xs font-mono opacity-50 hidden sm:inline-block">
                All 8 Services Active
              </span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {ALL_SERVICES.map((service) => {
                const Icon = service.icon;
                const isActive = activeIndex === service.id;
                return (
                  <motion.div
                    key={service.id}
                    variants={item}
                    onClick={() => {
                      setActiveIndex(service.id);
                      const el = document.getElementById("services");
                      if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
                    }}
                    whileHover={{ y: -4 }}
                    transition={{ type: "spring", stiffness: 300, damping: 22 }}
                    className={`cursor-pointer rounded-2xl border p-5 flex flex-col justify-between transition-all duration-300 ${
                      isActive
                        ? "border-primary/60 shadow-lg shadow-primary/10 bg-primary/8 ring-1 ring-primary/40"
                        : "border-foreground/10 dark:border-white/10 bg-card/40 dark:bg-white/5 hover:border-foreground/25 dark:hover:border-white/25"
                    }`}
                  >
                    <div>
                      <div className="flex items-center justify-between mb-4">
                        <div
                          className="inline-flex h-10 w-10 items-center justify-center rounded-xl transition-colors"
                          style={{
                            background: isActive ? "rgba(125,132,239,0.3)" : "rgba(125,132,239,0.12)",
                            border: "1px solid rgba(125,132,239,0.3)",
                          }}
                        >
                          <Icon className="h-5 w-5 text-primary" />
                        </div>
                        <span className="text-[11px] font-mono opacity-50">{service.tag}</span>
                      </div>

                      <h4
                        className="pt-serif text-lg font-normal tracking-tight mb-2 leading-snug"
                        style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}
                      >
                        {service.title}
                      </h4>
                      <p className="text-xs leading-relaxed opacity-75 mb-4">
                        {service.description}
                      </p>
                    </div>

                    <div className="space-y-1.5 pt-3 border-t border-foreground/10 dark:border-white/10">
                      {service.highlights.map((h, i) => (
                        <div key={i} className="flex items-center gap-1.5 text-[11px] font-mono opacity-80">
                          <CheckCircle2 className="size-3 text-primary shrink-0" />
                          <span>{h}</span>
                        </div>
                      ))}
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </div>

        </motion.div>
      </div>
    </section>
  );
}
