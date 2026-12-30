import type { Metadata } from "next";
import { HeroSection } from "@/components/sections/HeroSection";
import { JourneyIntro } from "@/components/sections/JourneyIntro";
import { AdventuresSection } from "@/components/sections/AdventuresSection";
import { WhyOutskyzSection } from "@/components/sections/WhyOutskyzSection";
import { DestinationsSection } from "@/components/sections/DestinationsSection";
import { PackagesSection } from "@/components/sections/PackagesSection";
import { FoundersSection } from "@/components/sections/FoundersSection";
import { GallerySection } from "@/components/sections/GallerySection";
import { FinalCtaSection } from "@/components/sections/FinalCtaSection";
import { siteConfig } from "@/config/site";
import { CatalogueBoundary } from "@/components/sections/CatalogueBoundary";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: { absolute: "Outskyz | Premium Adventure Experiences" },
  description:
    "Discover unforgettable adventures, destinations and experiences with Outskyz.",
  alternates: {
    canonical: "/",
  },
  openGraph: {
    title: "Outskyz | Premium Adventure Experiences",
    description:
      "Discover unforgettable adventures, destinations and experiences with Outskyz.",
    url: siteConfig.url,
    type: "website",
  },
};

/**
 * Organization structured data placeholder for SEO.
 */
const organizationStructuredData = {
  "@context": "https://schema.org",
  "@type": "Organization",
  name: siteConfig.name,
  url: siteConfig.url,
  description: siteConfig.description,
  email: siteConfig.contact.email,
  telephone: siteConfig.contact.phone,
  address: {
    "@type": "PostalAddress",
    addressLocality: siteConfig.contact.address,
  },
  sameAs: [siteConfig.socials.instagram, siteConfig.socials.youtube].filter(
    Boolean,
  ),
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(organizationStructuredData),
        }}
      />
      <HeroSection />
      <JourneyIntro />
      <CatalogueBoundary label="Packages">
        <PackagesSection />
      </CatalogueBoundary>
      <CatalogueBoundary label="Adventures">
        <AdventuresSection limit={3} />
      </CatalogueBoundary>
      <WhyOutskyzSection />
      <CatalogueBoundary label="Destinations">
        <DestinationsSection animate="fade-up" animateDelay={100} />
      </CatalogueBoundary>
      <FoundersSection animate="fade-up" animateDelay={100} />
      <CatalogueBoundary label="Gallery photos">
        <GallerySection animate="fade-up" animateDelay={200} />
      </CatalogueBoundary>
      <FinalCtaSection />
    </>
  );
}
