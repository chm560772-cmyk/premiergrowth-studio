import type { MetadataRoute } from "next";

export default function manifest(): MetadataRoute.Manifest {
  return {
    name: "Premier Growth Studio — Digital Agency & Full-Stack Engineering",
    short_name: "Premier Growth",
    description:
      "Full-service Digital Agency specializing in Custom Web Development, SaaS Engineering, Technical SEO, Branding, Digital Marketing, and AI Automation Services.",
    start_url: "/",
    display: "standalone",
    background_color: "#0A061C",
    theme_color: "#7d84ef",
    icons: [
      {
        src: "/favicon.svg",
        sizes: "any",
        type: "image/svg+xml",
      },
      {
        src: "/favicon-32x32.png",
        sizes: "32x32",
        type: "image/png",
      },
      {
        src: "/favicon-48x48.png",
        sizes: "48x48",
        type: "image/png",
      },
      {
        src: "/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "any",
      },
      {
        src: "/icon-512x512.png",
        sizes: "512x512",
        type: "image/png",
        purpose: "maskable",
      },
    ],
  };
}
