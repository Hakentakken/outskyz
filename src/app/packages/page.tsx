import { PageHero } from "@/components/sections/PageHero";
import { CatalogueBoundary } from "@/components/sections/CatalogueBoundary";
import { packagesHero } from "@/data/packages";
import { pageMetadata } from "@/lib/metadata";
import PackagesList from "./PackagesList";
import { getPackages } from "@/services/catalogue";
export const dynamic = "force-dynamic";
export const metadata = pageMetadata(
  "Packages",
  "Browse current adventure packages and prices.",
  "/packages",
);
async function CatalogueContent() {
  return <PackagesList packages={await getPackages()} />;
}

export default function PackagesPage() {
  return (
    <>
      <PageHero
        heading={packagesHero.heading}
        subtitle="Choose a package and enquire on WhatsApp. Our team will help you finalize the details and payment."
        image={packagesHero.image}
      />
      <CatalogueBoundary label="Packages">
        <CatalogueContent />
      </CatalogueBoundary>
    </>
  );
}
