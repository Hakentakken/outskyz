import type { MetadataRoute } from "next";
import { siteConfig } from "@/config/site";
import {
  getAdventures,
  getPackages,
  getDestinations,
} from "@/services/catalogue";
export const dynamic = "force-dynamic";
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [adventures, packages, destinations] = await Promise.all([
    getAdventures(),
    getPackages(),
    getDestinations(),
  ]);
  const paths = [
    "",
    "/about",
    "/team",
    "/safety",
    "/contact",
    "/faq",
    "/adventures",
    "/packages",
    "/destinations",
    "/gallery",
    "/services",
    "/services/drone-show",
    "/services/flying-led-display",
    "/terms",
    "/privacy-policy",
    "/cancellation-policy",
    ...adventures.map((a) => `/adventures/${a.slug}`),
    ...packages.map((p) => `/packages/${p.slug}`),
    ...destinations.map((d) => `/destinations/${d.slug}`),
  ];
  return paths.map((path) => ({ url: `${siteConfig.url}${path}` }));
}
