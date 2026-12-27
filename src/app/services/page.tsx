import type { Metadata } from "next";
import { AerialServicesSection } from "@/components/sections/AerialServicesSection";
import { siteConfig } from "@/config/site";

const description =
  "Explore Outskyz aerial services: synchronized drone shows and flying LED displays that turn the night sky into a stage for your event.";

export const metadata: Metadata = {
  title: `Services | ${siteConfig.name}`,
  description,
  alternates: {
    canonical: "/services",
  },
  openGraph: {
    title: `Services | ${siteConfig.name}`,
    description,
    url: `${siteConfig.url}/services`,
    type: "website",
  },
};

export default function ServicesPage() {
  return <AerialServicesSection />;
}
