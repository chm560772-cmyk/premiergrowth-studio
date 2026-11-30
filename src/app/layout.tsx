import type { Metadata, Viewport } from "next";
import { Inter, Space_Grotesk, Geist_Mono, DM_Serif_Display, Caveat } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/toaster";
import { HydrationGuard } from "@/components/hydration-guard";
import { DynamicTabTitle } from "@/components/dynamic-tab-title";
import { DevToolsTrap } from "@/components/devtools-trap";
import { FAQ_ITEMS } from "@/lib/faq-data";

// ─── SITE CONFIG ────────────────────────────────────────────────────────────
const SITE_URL = "https://premiergrowth.studio";
const SITE_NAME = "Premier Growth Studio";
const SITE_TITLE = "Premier Growth Studio ✦ Full-Service Digital Agency, Web Development & AI Automation";
const SITE_DESCRIPTION =
  "Premier Growth Studio is a full-service digital agency and web development company delivering custom web development, SaaS engineering, technical SEO services, digital marketing, UI/UX branding, and AI automation services for businesses in the USA, UK, UAE, Pakistan, and worldwide.";
const OG_IMAGE = `${SITE_URL}/opengraph-image`;

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  maximumScale: 5,
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#EBE9E5" },
    { media: "(prefers-color-scheme: dark)", color: "#111110" },
  ],
};

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const spaceGrotesk = Space_Grotesk({ variable: "--font-space-grotesk", subsets: ["latin"], weight: ["400", "500", "600", "700"] });
const geistMono = Geist_Mono({ variable: "--font-geist-mono", subsets: ["latin"] });
const dmSerif = DM_Serif_Display({ variable: "--font-dm-serif", subsets: ["latin"], weight: ["400"] });
const caveat = Caveat({ variable: "--font-caveat", subsets: ["latin"], weight: ["400", "500", "600", "700"] });

export const metadata: Metadata = {
  // ── Core ──────────────────────────────────────────────────────────────────
  metadataBase: new URL(SITE_URL),
  title: {
    default: SITE_TITLE,
    template: `%s | ${SITE_NAME}`,
  },
  description: SITE_DESCRIPTION,
  keywords: [
    "full-stack developer",
    "web developer for hire",
    "Next.js developer",
    "React developer",
    "Python automation engineer",
    "custom website development",
    "software engineer freelance",
    "REST API development",
    "admin dashboard development",
    "web scraping Python",
    "premiergrowth",
    "freelance developer Pakistan",
    "hire web developer",
    "portfolio website",
    "web app development",
    "database engineering",
    "PostgreSQL developer",
    "Node.js developer",
    "TypeScript developer",
    "Digital Marketing Agency",
    "Full Service Digital Agency",
    "Creative Digital Agency",
    "Business Growth Agency",
    "Web Development Agency",
    "Website Development Company",
    "Website Development Services",
    "Professional Website Design",
    "Custom Web Development",
    "Business Website Development",
    "E-commerce Website Development",
    "Custom Software Development",
    "SaaS Development Company",
    "SEO Agency",
    "Professional SEO Services",
    "Technical SEO Services",
    "International SEO Services",
    "Social Media Marketing Agency",
    "Facebook Ads Management",
    "Google Ads Management",
    "Instagram Marketing Services",
    "Digital Advertising Agency",
    "Branding Agency",
    "Brand Identity Design",
    "Graphic Design Agency",
    "Logo Design Services",
    "UI/UX Design Agency",
    "Creative Branding Services",
    "AI Automation Services",
    "AI Chatbot Development",
    "Business Process Automation",
    "Custom AI Solutions",
    "Digital Marketing Agency USA",
    "Web Development Company USA",
    "Digital Marketing Agency UK",
    "Web Design Agency UK",
    "Digital Marketing Agency Dubai",
    "Web Development Company UAE",
    "Digital Marketing Agency Pakistan",
    "Web Development Company Pakistan",
  ],
  authors: [{ name: "premiergrowth", url: SITE_URL }],
  creator: "premiergrowth",
  publisher: "premiergrowth",
  category: "Technology",
  classification: "Software Development & Web Design",
  referrer: "origin-when-cross-origin",
  robots: {
    index: true,
    follow: true,
    nocache: false,
    googleBot: {
      index: true,
      follow: true,
      noimageindex: false,
      "max-video-preview": -1,
      "max-image-preview": "large",
      "max-snippet": -1,
    },
  },
  // ── Canonical ─────────────────────────────────────────────────────────────
  alternates: {
    canonical: SITE_URL,
  },
  // ── Open Graph ────────────────────────────────────────────────────────────
  openGraph: {
    type: "website",
    locale: "en_US",
    url: SITE_URL,
    siteName: SITE_NAME,
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [
      {
        url: OG_IMAGE,
        width: 1200,
        height: 630,
        alt: "premiergrowth — Full-Stack Developer & Software Engineer",
      },
    ],
  },
  // ── Twitter / X ───────────────────────────────────────────────────────────
  twitter: {
    card: "summary_large_image",
    site: "@premiergrowth",
    creator: "@premiergrowth",
    title: SITE_TITLE,
    description: SITE_DESCRIPTION,
    images: [OG_IMAGE],
  },
  // ── Icons ─────────────────────────────────────────────────────────────────
  icons: {
    icon: [
      { url: "/favicon.svg?v=3", type: "image/svg+xml" },
      { url: "/favicon-32x32.png?v=3", sizes: "32x32", type: "image/png" },
      { url: "/favicon-48x48.png?v=3", sizes: "48x48", type: "image/png" },
      { url: "/favicon.ico?v=3", sizes: "any" },
      { url: "/icon-512x512.png?v=3", sizes: "512x512", type: "image/png" },
    ],
    shortcut: "/favicon.ico?v=3",
    apple: [
      { url: "/apple-touch-icon.png?v=3", sizes: "180x180", type: "image/png" },
    ],
  },
  // ── Verification (fill in when GSC is set up) ─────────────────────────────
  // verification: {
  //   google: "YOUR_GOOGLE_SITE_VERIFICATION_TOKEN",
  //   yandex: "YOUR_YANDEX_TOKEN",
  // },
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  // ── Schema.org JSON-LD structured data ─────────────────────────────────────
  const jsonLd = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "Person",
        "@id": `${SITE_URL}/#person`,
        "name": "premiergrowth",
        "url": SITE_URL,
        "description": SITE_DESCRIPTION,
        "jobTitle": "Full-Stack Developer & Software Engineer",
        "knowsAbout": [
          "Full-Stack Web Development",
          "Next.js",
          "React",
          "Python",
          "Node.js",
          "REST API Development",
          "PostgreSQL",
          "TypeScript",
          "Web Automation",
        ],
        "sameAs": [
          "https://www.upwork.com/freelancers/premiergrowth",
          "https://github.com/premiergrowth",
          "https://www.instagram.com/premiergrowth.co/",
          "https://www.facebook.com/profile.php?id=61596799148497",
          "https://www.tiktok.com/@premiergrowth.studio",
        ],
        "contactPoint": {
          "@type": "ContactPoint",
          "contactType": "customer support",
          "email": "hello@premiergrowth.studio",
          "availableLanguage": ["English"],
        },
      },
      {
        "@type": "WebSite",
        "@id": `${SITE_URL}/#website`,
        "url": SITE_URL,
        "name": SITE_NAME,
        "alternateName": ["premiergrowth.studio", "Premier Growth Studio"],
        "description": SITE_DESCRIPTION,
        "publisher": { "@id": `${SITE_URL}/#person` },
        "potentialAction": {
          "@type": "SearchAction",
          "target": {
            "@type": "EntryPoint",
            "urlTemplate": `${SITE_URL}/?q={search_term_string}`,
          },
          "query-input": "required name=search_term_string",
        },
        "inLanguage": "en-US",
      },
      {
        "@type": "WebPage",
        "@id": `${SITE_URL}/#webpage`,
        "url": SITE_URL,
        "name": SITE_TITLE,
        "description": SITE_DESCRIPTION,
        "isPartOf": { "@id": `${SITE_URL}/#website` },
        "about": { "@id": `${SITE_URL}/#person` },
        "datePublished": "2025-01-01",
        "dateModified": new Date().toISOString().split("T")[0],
        "inLanguage": "en-US",
        "potentialAction": {
          "@type": "ReadAction",
          "target": [SITE_URL],
        },
      },
      {
        "@type": "ProfessionalService",
        "@id": `${SITE_URL}/#service`,
        "name": "Premier Growth Studio — Digital Agency, Web Development & AI Automation",
        "url": SITE_URL,
        "description": SITE_DESCRIPTION,
        "provider": { "@id": `${SITE_URL}/#person` },
        "serviceType": [
          "Full-Service Digital Agency",
          "Web Development Agency",
          "Custom Web Development",
          "E-commerce Website Development",
          "SaaS Development Company",
          "Custom Software Development",
          "Technical SEO Services",
          "International SEO Services",
          "Social Media Marketing Agency",
          "Google Ads Management",
          "Facebook Ads Management",
          "UI/UX Design Agency",
          "Branding Agency & Logo Design Services",
          "AI Automation Services",
          "AI Chatbot Development",
          "Business Process Automation",
        ],
        "areaServed": [
          { "@type": "Country", "name": "United States" },
          { "@type": "Country", "name": "United Kingdom" },
          { "@type": "Country", "name": "United Arab Emirates" },
          { "@type": "Country", "name": "Pakistan" },
          { "@type": "Place", "name": "Worldwide" },
        ],
        "availableLanguage": ["English"],
        "priceRange": "$$",
      },
      {
        "@type": "FAQPage",
        "@id": `${SITE_URL}/#faq`,
        "mainEntity": FAQ_ITEMS.map((faq) => ({
          "@type": "Question",
          "name": faq.question,
          "acceptedAnswer": {
            "@type": "Answer",
            "text": faq.answer,
          },
        })),
      },
    ],
  };

  return (
    <html lang="en" suppressHydrationWarning className="light">
      <head>
        {/* Critical resource preloads — browser fetches these before React boots */}
        <link rel="preload" as="image" href="/sculpture-light.webp" fetchPriority="high" />
        <link rel="preload" as="fetch" href="/countries-110m.json" crossOrigin="anonymous" />
        {/* Schema.org Structured Data */}
        <script
          type="application/ld+json"
          dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
        />
        <script
          dangerouslySetInnerHTML={{
            __html: `
              (function() {
                if (typeof window !== 'undefined') {
                  var orig = console.error;
                  console.error = function() {
                    var args = Array.prototype.slice.call(arguments);
                    var text = args.map(function(a) {
                      return (typeof a === 'object' && a !== null) ? (a.message || a.stack || JSON.stringify(a)) : String(a);
                    }).join(' ');
                    if (
                      text.indexOf('bis_skin_checked') !== -1 ||
                      text.indexOf('bis_register') !== -1 ||
                      text.indexOf('__processed_') !== -1
                    ) {
                      return;
                    }
                    orig.apply(console, args);
                  };
                }
              })();
            `,
          }}
        />
      </head>
      <body suppressHydrationWarning className={`${inter.variable} ${spaceGrotesk.variable} ${geistMono.variable} ${dmSerif.variable} ${caveat.variable} antialiased bg-background text-foreground min-h-screen flex flex-col`}>
        <HydrationGuard />
        <DynamicTabTitle />
        <DevToolsTrap />
        {children}
        <Toaster />
      </body>
    </html>
  );
}
