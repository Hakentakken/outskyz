import { PageHero } from "@/components/sections/PageHero";
import { CatalogueBoundary } from "@/components/sections/CatalogueBoundary";
import { adventuresHero } from "@/data/adventures";
import type { Metadata } from "next";
import AdventuresList from "./AdventuresList";
import { getAdventures } from "@/services/catalogue";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Adventures",
  description: "Explore our available adventure experiences.",
  alternates: { canonical: "/adventures" },
};
async function CatalogueContent() {
  const adventures = (await getAdventures()).map(({ icon, ...adventure }) => {
    void icon;
    return adventure;
  });
  return <AdventuresList adventures={adventures} />;
}

export default function AdventuresPage() {
  return (
    <>
      <PageHero
        heading={adventuresHero.heading}
        subtitle={adventuresHero.subtitle}
        image={adventuresHero.image}
      />
      <CatalogueBoundary label="Adventures">
        <CatalogueContent />
      </CatalogueBoundary>
    </>
  );
}
