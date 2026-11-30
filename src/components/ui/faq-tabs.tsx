"use client";

import React, { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Plus, ArrowUpRight, MessageCircle } from "lucide-react";
import { cn } from "@/lib/utils";

export interface FaqEntry {
  question: string;
  answer: string;
}

export interface FaqTabsProps extends Omit<React.HTMLAttributes<HTMLElement>, "title"> {
  title?: string;
  subtitle?: string;
  categories: Record<string, string>;
  faqData: Record<string, FaqEntry[]>;
}

// Main reusable FAQ component
export const FAQ = ({
  title = "Common questions, clear answers.",
  subtitle = "// 05 · FAQ",
  categories,
  faqData,
  className,
  style,
  ...props
}: FaqTabsProps) => {
  const categoryKeys = Object.keys(categories);
  const [selectedCategory, setSelectedCategory] = useState(categoryKeys[0]);

  return (
    <section
      className={cn(
        "relative overflow-hidden px-4 sm:px-6 lg:px-8 py-20 sm:py-28 transition-colors",
        className
      )}
      style={style}
      {...props}
    >
      <div className="mx-auto max-w-4xl">
        <FAQHeader title={title} subtitle={subtitle} />
        <FAQTabs
          categories={categories}
          selected={selectedCategory}
          setSelected={setSelectedCategory}
        />
        <FAQList faqData={faqData} selected={selectedCategory} />

        {/* Bottom "Still have a question?" Contact CTA */}
        <div className="faq-cta-box relative z-10 mx-auto max-w-3xl rounded-2xl border backdrop-blur-md p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-sm mt-8 transition-colors">
          <div className="flex items-start sm:items-center gap-3.5">
            <div className="faq-cta-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border">
              <MessageCircle className="size-5 text-[#7d84ef]" />
            </div>
            <div>
              <h3 className="faq-cta-title text-lg sm:text-xl font-normal tracking-tight" style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}>
                Still have a question?
              </h3>
              <p className="faq-cta-desc text-xs sm:text-sm">
                Can&apos;t find what you&apos;re looking for? Send us a direct message and we&apos;ll reply within 24 hours.
              </p>
            </div>
          </div>

          <a
            href="#contact"
            className="faq-cta-btn group inline-flex shrink-0 items-center gap-2 rounded-full px-5 py-2.5 text-xs sm:text-sm font-medium hover:opacity-90 transition-all shadow-sm"
          >
            <span>Contact Us</span>
            <ArrowUpRight className="size-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
          </a>
        </div>
      </div>

      <style>{`
        /* ── FAQ CTA box ── */
        .faq-cta-box {
          background-color: rgba(255, 255, 255, 0.78);
          border-color: rgba(36, 36, 38, 0.14);
        }
        .dark .faq-cta-box {
          background-color: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.14);
        }

        /* Icon badge */
        .faq-cta-icon {
          background-color: rgba(125, 132, 239, 0.16);
          border-color: rgba(125, 132, 239, 0.35);
        }

        /* Title */
        .faq-cta-title {
          color: #18181b;
        }
        .dark .faq-cta-title {
          color: #ffffff;
        }

        /* Description */
        .faq-cta-desc {
          color: #52525b;
        }
        .dark .faq-cta-desc {
          color: #a1a1aa;
        }

        /* Contact Us button */
        .faq-cta-btn {
          background-color: #18181b;
          color: #ffffff;
        }
        .dark .faq-cta-btn {
          background-color: #ffffff;
          color: #18181b;
        }

        /* ── FAQ Tab buttons ── */
        .faq-tab {
          background-color: rgba(255, 255, 255, 0.72);
          border-color: rgba(36, 36, 38, 0.16);
          color: #27272a;
        }
        .dark .faq-tab {
          background-color: rgba(255, 255, 255, 0.06);
          border-color: rgba(255, 255, 255, 0.16);
          color: #e4e4e7;
        }
        .faq-tab.active {
          background-color: #7d84ef !important;
          border-color: #7d84ef !important;
          color: #ffffff !important;
          box-shadow: 0 6px 20px -4px rgba(125, 132, 239, 0.45);
        }

        /* ── FAQ Item cards ── */
        .faq-item {
          background-color: rgba(255, 255, 255, 0.65);
          border-color: rgba(36, 36, 38, 0.12);
        }
        .dark .faq-item {
          background-color: rgba(255, 255, 255, 0.05);
          border-color: rgba(255, 255, 255, 0.12);
        }
        .faq-item.open {
          background-color: rgba(255, 255, 255, 0.94);
          border-color: rgba(125, 132, 239, 0.55);
        }
        .dark .faq-item.open {
          background-color: rgba(36, 36, 50, 0.85);
          border-color: rgba(125, 132, 239, 0.55);
        }

        /* FAQ question text */
        .faq-question {
          color: #18181b;
        }
        .dark .faq-question {
          color: #f4f4f5;
        }

        /* FAQ answer text */
        .faq-answer {
          color: #52525b;
        }
        .dark .faq-answer {
          color: #a1a1aa;
        }

        /* FAQ plus icon */
        .faq-plus {
          color: #52525b;
        }
        .dark .faq-plus {
          color: #d4d4d8;
        }
        .faq-item.open .faq-plus {
          color: #7d84ef;
        }
      `}</style>
    </section>
  );
};

const FAQHeader = ({
  title,
  subtitle,
}: {
  title: string;
  subtitle: string;
}) => (
  <div className="relative z-10 flex flex-col items-center justify-center text-center mb-10">
    <span className="pt-hand text-xl pt-pen mb-3">
      {subtitle}
    </span>
    <h2
      className="faq-heading text-4xl sm:text-5xl lg:text-6xl font-normal tracking-tight text-balance leading-[1.08]"
      style={{ fontFamily: "var(--font-dm-serif), Georgia, serif" }}
    >
      {title}
    </h2>
    <p className="faq-subheading mt-4 text-sm sm:text-base max-w-xl leading-relaxed">
      Everything you need to know about our engineering process, timelines, code ownership, and ongoing support.
    </p>
    <style>{`
      .faq-heading { color: #18181b; }
      .dark .faq-heading { color: #ffffff; }
      .faq-subheading { color: #52525b; }
      .dark .faq-subheading { color: #a1a1aa; }
    `}</style>
    <span
      aria-hidden="true"
      className="pointer-events-none absolute -top-[260px] left-[50%] z-0 h-[420px] w-[520px] -translate-x-[50%] rounded-full bg-[#7d84ef]/10 blur-3xl"
    />
  </div>
);

const FAQTabs = ({
  categories,
  selected,
  setSelected,
}: {
  categories: Record<string, string>;
  selected: string;
  setSelected: (key: string) => void;
}) => (
  <div className="relative z-10 flex flex-wrap items-center justify-center gap-2.5 sm:gap-3 mb-10">
    {Object.entries(categories).map(([key, label]) => {
      const isActive = selected === key;
      return (
        <button
          key={key}
          type="button"
          onClick={() => setSelected(key)}
          className={cn(
            "faq-tab relative whitespace-nowrap rounded-full border px-4 py-2 text-xs sm:text-sm font-medium transition-all duration-300 cursor-pointer",
            isActive && "active"
          )}
        >
          {label}
        </button>
      );
    })}
  </div>
);

const FAQList = ({
  faqData,
  selected,
}: {
  faqData: Record<string, FaqEntry[]>;
  selected: string;
}) => (
  <div className="relative z-10 mx-auto max-w-3xl">
    <AnimatePresence mode="wait">
      {Object.entries(faqData).map(([category, questions]) => {
        if (selected === category) {
          return (
            <motion.div
              key={category}
              initial={{ opacity: 0, y: 14 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className="space-y-3.5"
            >
              {questions.map((faq, index) => (
                <FAQItem key={`${category}-${index}`} {...faq} />
              ))}
            </motion.div>
          );
        }
        return null;
      })}
    </AnimatePresence>
  </div>
);

const FAQItem = ({ question, answer }: FaqEntry) => {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <motion.div
      animate={isOpen ? "open" : "closed"}
      className={cn("faq-item rounded-2xl border backdrop-blur-md transition-colors", isOpen && "open")}
    >
      <button
        type="button"
        onClick={() => setIsOpen(!isOpen)}
        aria-expanded={isOpen}
        className="flex w-full items-center justify-between gap-4 p-4 sm:p-5 text-left cursor-pointer"
      >
        <span className="faq-question text-base sm:text-lg font-medium transition-colors">
          {question}
        </span>
        <motion.span
          variants={{
            open: { rotate: "45deg" },
            closed: { rotate: "0deg" },
          }}
          transition={{ duration: 0.2 }}
          className="shrink-0"
        >
          <Plus className="faq-plus h-5 w-5 transition-colors" />
        </motion.span>
      </button>
      <motion.div
        initial={false}
        animate={{
          height: isOpen ? "auto" : "0px",
          marginBottom: isOpen ? "16px" : "0px",
        }}
        transition={{ duration: 0.28, ease: "easeInOut" }}
        className="overflow-hidden px-4 sm:px-5"
      >
        <p className="faq-answer text-sm sm:text-base leading-relaxed">{answer}</p>
      </motion.div>
    </motion.div>
  );
};
