import { cache } from "react";
import { createPublicSupabaseClient } from "@/lib/supabase/server-public";
import {
  adventures as seedAdventures,
  mergeDbAdventure,
  type DbAdventure,
} from "@/data/adventures";
import { packages as seedPackages, type Package } from "@/data/packages";
import {
  destinations as seedDestinations,
  type Destination,
} from "@/data/destinations";
import {
  galleryImages as seedGallery,
  type DbGalleryImage,
  mapDbGalleryImage,
} from "@/data/gallery";
import { images } from "@/config/images";

/** Matches public.packages; verified against the connected project's columns. */
export interface DbPackage {
  id: string;
  slug: string;
  name: string;
  description: string | null;
  destination: string | null;
  duration: string | null;
  duration_days: number | null;
  price: number;
  currency: string;
  image: string | null;
  group_size: string | null;
  overview: string | null;
  is_active: boolean;
}
const configured = Boolean(process.env.NEXT_PUBLIC_SUPABASE_URL);

// React cache deduplicates within one render. Pages are dynamic: edits publish on
// the next request without relying on the deployment's read-only static cache.
export const getAdventures = cache(async () => {
  if (!configured)
    return seedAdventures.map((a) => ({ ...a, is_active: false }));
  const { data, error } = await createPublicSupabaseClient()
    .from("adventures")
    .select("*")
    .eq("is_active", true)
    .order("number")
    .abortSignal(AbortSignal.timeout(8_000));
  if (error)
    throw new Error("The adventure catalogue is temporarily unavailable.");
  return (data as DbAdventure[]).map((row) => mergeDbAdventure(row));
});
export const getAdventure = cache(async (slug: string) =>
  (await getAdventures()).find((a) => a.slug === slug),
);

export const getPackages = cache(async (): Promise<Package[]> => {
  if (!configured) return seedPackages.map((p) => ({ ...p, bookable: false }));
  const { data, error } = await createPublicSupabaseClient()
    .from("packages")
    .select("*")
    .eq("is_active", true)
    .order("created_at")
    .abortSignal(AbortSignal.timeout(8_000));
  if (error)
    throw new Error("The package catalogue is temporarily unavailable.");
  return (data as DbPackage[]).map((row) => {
    const seed = seedPackages.find((p) => p.slug === row.slug);
    const price = Number(row.price);
    return {
      ...seed,
      slug: row.slug,
      name: row.name,
      description: row.description ?? "",
      destination: row.destination ?? "",
      duration: row.duration ?? "",
      durationDays: row.duration_days ?? 0,
      price:
        price > 0
          ? new Intl.NumberFormat("en-IN", {
              style: "currency",
              currency: row.currency,
            }).format(price)
          : "Price on enquiry",
      numericPrice: price,
      currency: row.currency,
      bookable: price > 0 && ["INR", "USD"].includes(row.currency),
      image: row.image || seed?.image || images.adventureHero,
      groupSize: row.group_size ?? "",
      overview: row.overview ?? "",
      highlights: seed?.highlights ?? [],
      itinerary: seed?.itinerary ?? [],
      includes: seed?.includes ?? [],
      excludes: seed?.excludes ?? [],
      requirements: seed?.requirements ?? [],
      cancellationPolicy:
        seed?.cancellationPolicy ?? "Contact us for cancellation terms.",
      gallery: seed?.gallery ?? [],
      adventureType: seed?.adventureType ?? "",
    };
  });
});
export const getPackage = cache(async (slug: string) =>
  (await getPackages()).find((p) => p.slug === slug),
);

interface DbDestination {
  slug: string;
  name: string;
  country: string | null;
  short_description: string | null;
  description: string | null;
  image: string | null;
  adventure_count: number | null;
}
export const getDestinations = cache(async (): Promise<Destination[]> => {
  if (!configured) return seedDestinations;
  const { data, error } = await createPublicSupabaseClient()
    .from("destinations")
    .select("*")
    .eq("is_active", true)
    .order("created_at")
    .abortSignal(AbortSignal.timeout(8_000));
  if (error)
    throw new Error("The destination catalogue is temporarily unavailable.");
  return (data as DbDestination[]).map((row) => {
    const seed = seedDestinations.find((d) => d.slug === row.slug);
    return {
      ...seed,
      slug: row.slug,
      name: row.name,
      country: row.country ?? "",
      shortDescription: row.short_description ?? "",
      description: row.description ?? "",
      image: row.image || seed?.image || images.adventureHero,
      adventureCount: row.adventure_count ?? 0,
      about: seed?.about ?? row.description ?? "",
      whyVisit: seed?.whyVisit ?? [],
      experiences: seed?.experiences ?? [],
      gallery: seed?.gallery ?? [],
      travelInfo: seed?.travelInfo ?? {
        bestTime: "Ask our team",
        language: "Ask our team",
        currency: "Ask our team",
        visa: "Ask our team",
      },
      faqs: seed?.faqs ?? [],
      packageSlugs: seed?.packageSlugs ?? [],
    };
  });
});
export const getDestination = cache(async (slug: string) =>
  (await getDestinations()).find((d) => d.slug === slug),
);
export const getGallery = cache(async () => {
  if (!configured) return seedGallery;
  const { data, error } = await createPublicSupabaseClient()
    .from("gallery_images")
    .select("*")
    .eq("is_active", true)
    .order("created_at", { ascending: false })
    .abortSignal(AbortSignal.timeout(8_000));
  if (error) throw new Error("The gallery is temporarily unavailable.");
  return (data as DbGalleryImage[]).map(mapDbGalleryImage);
});
