"use client";

import dynamic from "next/dynamic";

const AboutUsPage30 = dynamic(
  () => import("@/components/ui/shadcn-studio-about-us-page-30"),
  {
    ssr: false,
    loading: () => (
      <section id="about" className="bg-background py-16 lg:py-24 px-4 sm:px-6 lg:px-8">
        <div className="mx-auto max-w-5xl space-y-4">
          <p className="text-primary text-lg font-medium italic">// The Creators</p>
          <h2 className="text-2xl font-semibold sm:text-3xl lg:text-4xl">
            Meet Areeb &amp; Ahsan — The Minds Behind the Pixels
          </h2>
        </div>
      </section>
    ),
  }
);

export function About() {
  return (
    <AboutUsPage30
      eyebrow="// The Creators"
      heading="Meet Areeb & Ahsan — The Minds Behind the Pixels"
    />
  );
}
