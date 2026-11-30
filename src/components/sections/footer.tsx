"use client";

import { motion } from "framer-motion";
import { Github, Instagram, Facebook, Mail, MessageCircle, ArrowUpRight } from "lucide-react";
import { UpworkIcon, TikTokIcon } from "@/components/ui/social-icons";

const SOCIAL = [
  { label: "Upwork", href: "https://www.upwork.com/freelancers/premiergrowth", icon: UpworkIcon },
  { label: "GitHub", href: "https://github.com/premiergrowth", icon: Github },
  { label: "Instagram", href: "https://www.instagram.com/premiergrowth.co/", icon: Instagram },
  { label: "Facebook", href: "https://www.facebook.com/profile.php?id=61596799148497", icon: Facebook },
  { label: "TikTok", href: "https://www.tiktok.com/@premiergrowth.studio", icon: TikTokIcon },
  { label: "Email", href: "mailto:hello@premiergrowth.studio", icon: Mail },
  { label: "WhatsApp", href: "#contact", icon: MessageCircle },
];

const LINKS = [
  { label: "About", href: "#about" },
  { label: "Expertise", href: "#expertise" },
  { label: "Services", href: "#services" },
  { label: "Work", href: "#work" },
  { label: "Reviews", href: "#testimonials" },
  { label: "Contact", href: "#contact" },
];

export function Footer() {
  return (
    <footer
      className="mt-auto border-t"
      style={{ borderColor: "var(--rule)", background: "var(--section-bg)", backdropFilter: "blur(4px)", color: "var(--section-fg)" }}
      aria-label="Site footer"
      itemScope
      itemType="https://schema.org/WPFooter"
    >
      <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8 py-16">
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-8 pb-12 border-b" style={{ borderColor: "var(--rule)" }}>
          <div>
            <div className="pt-hand text-xl pt-pen mb-3">Let&apos;s build</div>
            <h3 className="pt-serif text-3xl sm:text-5xl font-normal tracking-tight text-balance leading-[1.05] max-w-xl" style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}>
              Have a project in mind?
            </h3>
          </div>
          <a href="#contact" className="group inline-flex items-center gap-2 self-start rounded-full px-6 py-3.5 text-sm font-semibold transition-colors" style={{ background: "var(--pen)", color: "#fff" }}>
            Start a project
            <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 py-12">
          <div className="md:col-span-5">
            <div className="flex items-center gap-2.5 mb-4">
              <div className="h-8 w-8 rounded-md border flex items-center justify-center" style={{ borderColor: "rgba(125,132,239,0.3)" }}>
                <span className="pt-serif font-bold text-base pt-pen" style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}>p</span>
              </div>
              <span className="pt-serif font-normal text-sm tracking-tight" style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}>premiergrowth</span>
            </div>
            <p className="text-sm pt-muted leading-relaxed max-w-xs">
              Full-service digital agency &amp; web development company building custom websites, SaaS, AI automation, branding, and SEO growth worldwide.
            </p>
            <div className="flex items-center gap-2 mt-6">
              {SOCIAL.map((s) => {
                const Icon = s.icon;
                return (
                  <a key={s.label} href={s.href} aria-label={s.label} className="inline-flex h-9 w-9 items-center justify-center rounded-full border pt-muted hover:text-[var(--pen)] transition-colors" style={{ borderColor: "var(--rule)", background: "rgba(36,36,38,0.04)" }}>
                    <Icon className="h-4 w-4" />
                  </a>
                );
              })}
            </div>
          </div>
          <div className="md:col-span-3 md:col-start-7">
            <div className="pt-hand text-sm uppercase tracking-widest pt-muted mb-4">Navigate</div>
            <ul className="space-y-2.5">
              {LINKS.map((l) => (
                <li key={l.label}>
                  <a href={l.href} className="text-sm pt-muted hover:text-[var(--ink)] transition-colors">{l.label}</a>
                </li>
              ))}
            </ul>
          </div>
          <div className="md:col-span-3">
            <div className="pt-hand text-sm uppercase tracking-widest pt-muted mb-4">Status</div>
            <div className="inline-flex items-center gap-2 text-sm pt-muted mb-3">
              <span className="relative flex h-2 w-2">
                <span className="absolute inline-flex h-full w-full animate-ping rounded-full opacity-60" style={{ background: "var(--pen)" }} />
                <span className="relative inline-flex h-2 w-2 rounded-full" style={{ background: "var(--pen)" }} />
              </span>
              Available for work
            </div>
            <p className="text-xs pt-muted leading-relaxed">Open to freelance projects and collaborations.</p>
          </div>
        </div>
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-8 border-t text-xs pt-muted" style={{ borderColor: "var(--rule)" }}>
          <div>&copy; {new Date().getFullYear()} premiergrowth. All rights reserved.</div>
          <div className="font-mono">Built with Next.js · Three.js · GSAP</div>
        </div>
      </div>
    </footer>
  );
}
