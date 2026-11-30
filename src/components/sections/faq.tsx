"use client";

import React, { memo } from "react";
import { FAQ as FaqTabs } from "@/components/ui/faq-tabs";
import { FAQ_CATEGORIES, FAQ_BY_CATEGORY } from "@/lib/faq-data";

export const FAQ = memo(function FAQ() {
  return (
    <FaqTabs
      id="faq"
      title="Common questions, clear answers."
      subtitle="// 05 · FAQ"
      categories={FAQ_CATEGORIES}
      faqData={FAQ_BY_CATEGORY}
      className="bg-transparent"
      style={{
        background: "var(--section-bg)",
        backdropFilter: "blur(4px)",
        color: "var(--section-fg)",
      }}
    />
  );
});

FAQ.displayName = "FAQ";
