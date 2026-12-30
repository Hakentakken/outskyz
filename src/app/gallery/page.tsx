import { PageHero } from "@/components/sections/PageHero";
import { CatalogueBoundary } from "@/components/sections/CatalogueBoundary";
import { galleryHero } from "@/data/gallery";
import type { Metadata } from "next";
import { getGallery } from "@/services/catalogue";
import GalleryList from "./GalleryList";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Gallery",
  alternates: { canonical: "/gallery" },
};
async function CatalogueContent() {
  return <GalleryList galleryImages={await getGallery()} />;
}

export default function GalleryPage() {
  return (
    <>
      <PageHero
        heading={galleryHero.heading}
        subtitle={galleryHero.subtitle}
        image={galleryHero.image}
      />
      <CatalogueBoundary label="Gallery photos">
        <CatalogueContent />
      </CatalogueBoundary>
    </>
  );
}
