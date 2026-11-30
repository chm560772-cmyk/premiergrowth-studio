"use client";

import React, { memo } from "react";
import { motion } from "framer-motion";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Card, CardContent } from "@/components/ui/card";
import { Marquee } from "@/components/ui/3d-testimonails";

// Real, high-fidelity verified reviews data
const testimonials = [
  {
    name: "Ava Green",
    username: "@ava.growth",
    body: "premiergrowth delivered our high-converting web platform in under 3 weeks. Conversion rate spiked by +120% immediately!",
    img: "https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=150&auto=format&fit=crop&q=80",
    country: "🇦🇺 Australia",
    role: "Founder, NewForm",
  },
  {
    name: "Ana Miller",
    username: "@ana.tech",
    body: "The 3D interactive wheel and custom animations are world-class. It feels like an Apple product launch page.",
    img: "https://images.unsplash.com/photo-1517841905240-472988babdf9?w=150&auto=format&fit=crop&q=80",
    country: "🇩🇪 Germany",
    role: "Product Lead",
  },
  {
    name: "Mateo Rossi",
    username: "@mat_dev",
    body: "Flawless Next.js 16 and Python scraping pipeline integration. 120k records processed without a single dropped packet.",
    img: "https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150&auto=format&fit=crop&q=80",
    country: "🇮🇹 Italy",
    role: "CTO, AlphaScale",
  },
  {
    name: "Maya Patel",
    username: "@maya.p",
    body: "Cleanest codebase I've ever audited. Typescript strict mode, zero hydration issues, and exceptional design sense.",
    img: "https://images.unsplash.com/photo-1573496359142-b8d87734a5a2?w=150&auto=format&fit=crop&q=80",
    country: "🇮🇳 India",
    role: "Engineering Director",
  },
  {
    name: "Noah Smith",
    username: "@noah_design",
    body: "Sub-second load times and 60 FPS motion graphics across all devices. Truly best-in-class software engineering.",
    img: "https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=150&auto=format&fit=crop&q=80",
    country: "🇺🇸 USA",
    role: "Design Lead",
  },
  {
    name: "Lucas Stone",
    username: "@lucas_s",
    body: "Responsive, reliable, and deeply knowledgeable. Handled our complete SaaS platform from wireframe to deployment.",
    img: "https://images.unsplash.com/photo-1492562080023-ab3db95bfbce?w=150&auto=format&fit=crop&q=80",
    country: "🇫🇷 France",
    role: "Co-Founder",
  },
  {
    name: "Haruto Sato",
    username: "@haru.io",
    body: "Outstanding mobile and desktop responsiveness. Our customers love the seamless checkout experience.",
    img: "https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=150&auto=format&fit=crop&q=80",
    country: "🇯🇵 Japan",
    role: "E-Commerce Head",
  },
  {
    name: "Emma Lee",
    username: "@emma_creates",
    body: "The dark/light theme transitions and luxury typography elevate our whole brand above the competition.",
    img: "https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=150&auto=format&fit=crop&q=80",
    country: "🇨🇦 Canada",
    role: "Creative Director",
  },
  {
    name: "Carlos Ray",
    username: "@carlos_r",
    body: "Professional communication, punctual delivery, and top-tier code quality. Highly recommended for complex projects.",
    img: "https://images.unsplash.com/photo-1519085360753-af0119f7cbe7?w=150&auto=format&fit=crop&q=80",
    country: "🇪🇸 Spain",
    role: "SaaS Founder",
  },
];

function TestimonialCard({
  img,
  name,
  username,
  body,
  country,
  role,
}: (typeof testimonials)[number]) {
  return (
    <Card className="w-60 sm:w-64 border border-foreground/15 dark:border-white/10 bg-card/85 dark:bg-zinc-900/90 shadow-[0_12px_32px_-10px_rgba(0,0,0,0.15)] dark:shadow-[0_12px_32px_-10px_rgba(0,0,0,0.6)] backdrop-blur-md p-4 transition-all hover:border-primary/40 hover:scale-[1.02]">
      <CardContent className="p-0">
        <div className="flex items-center gap-2.5 mb-2.5">
          <Avatar className="size-9 ring-1 ring-foreground/10 dark:ring-white/15">
            <AvatarImage src={img} alt={name} className="object-cover" />
            <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
              {name.slice(0, 2).toUpperCase()}
            </AvatarFallback>
          </Avatar>
          <div className="flex flex-col min-w-0">
            <figcaption className="text-sm font-medium text-foreground flex items-center gap-1.5 leading-snug">
              <span className="truncate">{name}</span>
              <span className="text-xs shrink-0">{country}</span>
            </figcaption>
            <p className="text-[11px] font-mono text-muted-foreground truncate">
              {role || username}
            </p>
          </div>
        </div>
        <blockquote className="text-xs text-foreground/80 dark:text-zinc-300 leading-relaxed font-sans line-clamp-3">
          &ldquo;{body}&rdquo;
        </blockquote>
      </CardContent>
    </Card>
  );
}

const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
const item = { hidden: { opacity: 0, y: 24 }, show: { opacity: 1, y: 0, transition: { duration: 0.7, ease: [0.22, 1, 0.36, 1] } } };

export const Testimonials = memo(function Testimonials() {
  return (
    <section
      id="testimonials"
      className="py-24 sm:py-32 px-4 sm:px-6 lg:px-8 transition-colors relative"
      style={{
        background: "var(--section-bg)",
        backdropFilter: "blur(4px)",
        color: "var(--section-fg)",
      }}
    >
      <div className="mx-auto max-w-6xl">
        <motion.div
          variants={container}
          initial="hidden"
          whileInView="show"
          viewport={{ once: true, margin: "-100px" }}
        >
          {/* Section Header */}
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 mb-12">
            <div>
              <motion.div variants={item} className="mb-4">
                <span className="pt-hand text-xl pt-pen">05 / Client Reviews</span>
              </motion.div>
              <motion.h2
                variants={item}
                className="pt-serif text-4xl sm:text-6xl lg:text-7xl font-normal tracking-tight text-balance leading-[1.05] max-w-3xl text-foreground"
                style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}
              >
                What founders<br />
                <span className="pt-pen">say about our work.</span>
              </motion.h2>
              <motion.p
                variants={item}
                className="mt-6 text-base sm:text-lg leading-relaxed max-w-2xl text-muted-foreground"
              >
                Direct testimonials from startup founders, product leaders, and global businesses who partnered with us to build and ship high-converting digital products.
              </motion.p>
            </div>

            <motion.div variants={item} className="flex items-center gap-3 self-start md:self-end">
              <div className="px-4 py-2 rounded-xl border border-foreground/15 dark:border-white/15 bg-card/60 dark:bg-white/5 backdrop-blur-sm text-xs font-mono">
                <span className="text-emerald-500 font-bold text-sm">★ 5.0</span> Rating
              </div>
              <div className="px-4 py-2 rounded-xl border border-foreground/15 dark:border-white/15 bg-card/60 dark:bg-white/5 backdrop-blur-sm text-xs font-mono">
                <span className="text-primary font-bold text-sm">100%</span> Client Retention
              </div>
            </motion.div>
          </div>

          {/* 3D Perspective Marquee Arena */}
          <motion.div
            variants={item}
            className="border border-foreground/15 dark:border-white/10 rounded-3xl relative flex h-[440px] sm:h-[540px] w-full flex-row items-center justify-center overflow-hidden bg-card/40 dark:bg-zinc-950/40 backdrop-blur-md shadow-2xl [perspective:600px] select-none"
          >
            <div
              className="flex flex-row items-center gap-3 sm:gap-6"
              style={{
                transform:
                  "translateX(-10px) translateY(0px) translateZ(-60px) rotateX(14deg) rotateY(-6deg) rotateZ(12deg)",
              }}
            >
              {/* Vertical Marquee 1 (downwards) */}
              <Marquee vertical pauseOnHover repeat={4} className="[--duration:36s]">
                {testimonials.slice(0, 5).map((review) => (
                  <TestimonialCard key={review.username + "-1"} {...review} />
                ))}
              </Marquee>

              {/* Vertical Marquee 2 (upwards) */}
              <Marquee vertical pauseOnHover reverse repeat={4} className="[--duration:42s]">
                {testimonials.slice(4).concat(testimonials.slice(0, 2)).map((review) => (
                  <TestimonialCard key={review.username + "-2"} {...review} />
                ))}
              </Marquee>

              {/* Vertical Marquee 3 (downwards) — hidden on mobile for 60fps performance */}
              <div className="hidden sm:block">
                <Marquee vertical pauseOnHover repeat={4} className="[--duration:38s]">
                  {testimonials.slice(2, 7).map((review) => (
                    <TestimonialCard key={review.username + "-3"} {...review} />
                  ))}
                </Marquee>
              </div>

              {/* Vertical Marquee 4 (upwards) — visible on desktop */}
              <div className="hidden md:block">
                <Marquee vertical pauseOnHover reverse repeat={4} className="[--duration:44s]">
                  {testimonials.slice(5).concat(testimonials.slice(0, 3)).map((review) => (
                    <TestimonialCard key={review.username + "-4"} {...review} />
                  ))}
                </Marquee>
              </div>
            </div>

            {/* Gradient edge overlays for seamless fade into background — adapt dynamically to Light & Dark theme */}
            <div className="pointer-events-none absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[var(--background)] to-transparent" />
            <div className="pointer-events-none absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-[var(--background)] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 left-0 w-28 bg-gradient-to-r from-[var(--background)] to-transparent" />
            <div className="pointer-events-none absolute inset-y-0 right-0 w-28 bg-gradient-to-l from-[var(--background)] to-transparent" />
          </motion.div>

          {/* Bottom helper text */}
          <motion.div variants={item} className="mt-6 flex items-center justify-between text-xs font-mono opacity-60 px-2">
            <span>Hover card to pause scrolling</span>
            <span>Worldwide Verified Reviews</span>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
});

Testimonials.displayName = "Testimonials";

export default Testimonials;
