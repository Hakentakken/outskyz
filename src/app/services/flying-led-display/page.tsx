import type { Metadata } from "next";
import { AerialServiceDetail } from "@/components/sections/AerialServiceDetail";
import { aerialServices } from "@/data/aerialServices";
import { siteConfig } from "@/config/site";

const service = aerialServices[1];
const description =
  "Make your message part of the sky with a flying LED display for greetings, event announcements, branding and advertising.";

export const metadata: Metadata = {
  title: `Flying LED Display | ${siteConfig.name}`,
  description,
  alternates: {
    canonical: "/services/flying-led-display",
  },
  openGraph: {
    title: `Flying LED Display | ${siteConfig.name}`,
    description,
    url: `${siteConfig.url}/services/flying-led-display`,
    type: "website",
  },
};

export default function FlyingLedDisplayPage() {
  return <AerialServiceDetail service={service} />;
}
