export interface FaqItem {
  id?: string;
  question: string;
  answer: string;
}

export const FAQ_CATEGORIES: Record<string, string> = {
  "web-dev": "Web, Mobile & Software",
  "automation": "AI, Automation & Cloud",
  "process": "Design, Pricing & Process",
  "support": "SEO & Maintenance",
};

export const FAQ_BY_CATEGORY: Record<string, FaqItem[]> = {
  "web-dev": [
    {
      question: "What tech stack do you use for websites and web applications?",
      answer:
        "We build production web apps with Next.js 16 (App Router), React 19, TypeScript, Tailwind CSS v4, Node.js, and PostgreSQL/Prisma. Every interface is crafted for sub-second loads, crisp typography, and 60 FPS GPU-accelerated motion.",
    },
    {
      question: "Do you build custom responsive websites from scratch or use templates?",
      answer:
        "As a dedicated website development company, every project is custom-engineered around your brand identity and conversion goals. We deliver professional website design, business website development, and e-commerce website development without bloated templates.",
    },
    {
      question: "Can you build custom admin dashboards and SaaS platforms?",
      answer:
        "Yes. As a custom software development and SaaS development company, we architect role-based admin panels with real-time analytics, interactive charts, secure authentication, multi-tenant database schemas, and CSV/PDF export engines.",
    },
    {
      question: "Do you also build iOS and Android mobile apps?",
      answer:
        "Yes. We build cross-platform iOS and Android mobile apps using React Native and Flutter with smooth 60 FPS animations, push notifications, secure authentication, and full App Store / Google Play deployment.",
    },
  ],
  "automation": [
    {
      question: "What AI, automation, and Cloud/DevOps services do you offer?",
      answer:
        "We provide custom AI solutions and AI automation services including AI chatbot development, LLM integrations, business process automation, Python web scrapers, WhatsApp/Telegram bots, Dockerized CI/CD pipelines, and zero-downtime Cloud deployments on AWS, Vercel, and Netlify.",
    },
    {
      question: "Can you integrate third-party APIs and payment gateways?",
      answer:
        "Yes. We design clean REST & GraphQL APIs and integrate Stripe, webhooks, CRM platforms, AI models, and SaaS tools directly into your application.",
    },
    {
      question: "How do you ensure reliability for automated bots and pipelines?",
      answer:
        "Our backend pipelines use structured error handling, automatic retries, rate-limit protection, health monitoring, and clean logging to maintain 99.9% uptime.",
    },
  ],
  "process": [
    {
      question: "How long does it take to build and launch a project?",
      answer:
        "We move at lightning speed. Small websites, landing pages, and scripts are completed in just 1 day. Even large-scale full-stack web applications, SaaS platforms, or custom Python automation systems are delivered in 4–5 days with daily progress updates.",
    },
    {
      question: "Do you handle UI/UX & Graphic Design as well as development?",
      answer:
        "Yes. As a creative branding and UI/UX design agency, we offer brand identity design, logo design services, graphic design, Figma wireframes, interactive prototypes, and complete design systems before a single line of production code is written.",
    },
    {
      question: "Do I get 100% ownership of the source code and assets?",
      answer:
        "Yes, always. Once completed, you receive 100% ownership of the clean, documented Git repository, custom UI components, database schemas, and deployment configs—with zero vendor lock-in.",
    },
  ],
  "support": [
    {
      question: "Will my website be optimized for Google SEO and digital marketing?",
      answer:
        "Yes. As a full-service SEO agency and online marketing agency, we provide professional SEO services, technical SEO services, and international SEO services out of the box — plus Google Ads management, Facebook Ads management, and Instagram marketing services for full-funnel growth.",
    },
    {
      question: "Which international markets and countries do you serve?",
      answer:
        "We partner remotely with startups and enterprises across the USA, United Kingdom (UK), UAE (including Dubai), Pakistan, and worldwide — delivering digital marketing, web design, custom web development, and AI automation across every time zone.",
    },
    {
      question: "Do you provide post-launch maintenance and bug fixing?",
      answer:
        "Yes. Every project includes 30 days of complimentary post-launch support. Beyond that, we offer flexible maintenance plans for security updates, Lighthouse audits, and rapid feature iterations.",
    },
    {
      question: "How can we start a project or discuss requirements?",
      answer:
        "Simply use the Contact section below to share your project idea, timeline, and goals. We review every inquiry and respond within 24 hours with a clear technical roadmap.",
    },
  ],
};

// Flattened list used by layout.tsx to generate Schema.org FAQPage JSON-LD
export const FAQ_ITEMS: FaqItem[] = Object.values(FAQ_BY_CATEGORY).flat();
