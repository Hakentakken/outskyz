import { CatalogueBoundary } from "@/components/sections/CatalogueBoundary";
import Link from "next/link";
import { PageHero } from "@/components/sections/PageHero";
import { Section } from "@/components/sections/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Container } from "@/components/ui/Container";
import { DestinationsGrid } from "@/components/sections/DestinationsGrid";
import type { Metadata } from "next";
import { getDestinations } from "@/services/catalogue";
import { destinationsHero } from "@/data/destinations";

export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "Destinations",
  alternates: { canonical: "/destinations" },
};
export default function DestinationsPage() {
  return (
    <>
      <PageHero
        heading={destinationsHero.heading}
        subtitle={destinationsHero.subtitle}
        image={destinationsHero.image}
      />

      <Section background="default" spacing="small">
        <Container>
          <Breadcrumb
            items={[{ label: "Home", href: "/" }, { label: "Destinations" }]}
          />
        </Container>
      </Section>

      <CatalogueBoundary label="Destinations">
        <DestinationResults />
      </CatalogueBoundary>
    </>
  );
}

async function DestinationResults() {
  const destinations = await getDestinations();
  return (
    <Section background="default" spacing="large">
      <SectionHeading
        eyebrow="Destinations"
        title="Explore the World"
        align="center"
      />

      {destinations.length ? (
        <DestinationsGrid destinations={destinations} />
      ) : (
        <div className="mx-auto mt-10 max-w-xl text-center">
          <p className="text-ivory/80">
            Explore our travel packages or ask our team to plan a journey around
            your preferred destination.
          </p>
          <div className="mt-6 flex flex-wrap justify-center gap-4">
            <Link
              href="/packages"
              className="bg-gold inline-flex min-h-11 items-center rounded-sm px-6 py-3 font-semibold text-black"
            >
              Explore packages
            </Link>
            <Link
              href="/contact?interest=travel"
              className="border-gold/40 text-gold inline-flex min-h-11 items-center rounded-sm border px-6 py-3"
            >
              Plan a journey
            </Link>
          </div>
        </div>
      )}
    </Section>
  );
}
