import type { Metadata } from "next";
import { AerialServiceDetail } from "@/components/sections/AerialServiceDetail";
import { aerialServices } from "@/data/aerialServices";
import { siteConfig } from "@/config/site";

const service = aerialServices[0];
const description =
  "Create a custom drone show with coordinated lights, formations and visual storytelling for celebrations, launches and festivals.";

export const metadata: Metadata = {
  title: `Drone Show | ${siteConfig.name}`,
  description,
  alternates: {
    canonical: "/services/drone-show",
  },
  openGraph: {
    title: `Drone Show | ${siteConfig.name}`,
    description,
    url: `${siteConfig.url}/services/drone-show`,
    type: "website",
  },
};

export default function DroneShowPage() {
  return <AerialServiceDetail service={service} />;
}
