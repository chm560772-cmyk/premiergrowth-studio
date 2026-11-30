import type { MetadataRoute } from "next";

const SITE_URL = "https://premiergrowth.studio";

/**
 * Next.js dynamic sitemap.xml
 * Served at /sitemap.xml — submitted to Google Search Console
 *
 * Since this is a single-page portfolio with anchor-based navigation,
 * the homepage covers all sections. We list each named section as a
 * fragment URL for semantic completeness, but the canonical is the root.
 */
export default function sitemap(): MetadataRoute.Sitemap {
  const now = new Date();

  return [
    {
      url: SITE_URL,
      lastModified: now,
      changeFrequency: "weekly",
      priority: 1.0,
      images: [
        `${SITE_URL}/sculpture-light.webp`,
        `${SITE_URL}/opengraph-image`,
      ],
    },
    {
      url: `${SITE_URL}/#about`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.6,
    },
    {
      url: `${SITE_URL}/#expertise`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/#services`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.9,
    },
    {
      url: `${SITE_URL}/#work`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/#testimonials`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.7,
    },
    {
      url: `${SITE_URL}/#faq`,
      lastModified: now,
      changeFrequency: "monthly",
      priority: 0.8,
    },
    {
      url: `${SITE_URL}/#contact`,
      lastModified: now,
      changeFrequency: "yearly",
      priority: 0.8,
    },
  ];
}
