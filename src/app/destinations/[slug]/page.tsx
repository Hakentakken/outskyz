import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ChevronRight } from "lucide-react";
import { Section } from "@/components/sections/Section";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Container } from "@/components/ui/Container";
import { GoldLine } from "@/components/ui/GoldLine";
import { resources } from "@/config/resources";
import { AmbientVideo } from "@/components/ui/AmbientVideo";
import { getPackages, getDestination } from "@/services/catalogue";
export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const destination = await getDestination(slug);

  if (!destination) {
    return { title: "Destination Not Found" };
  }

  return {
    title: destination.name,
    description: destination.shortDescription,
    alternates: { canonical: `/destinations/${slug}` },
  };
}

export default async function DestinationPage({ params }: Props) {
  const { slug } = await params;
  const destination = await getDestination(slug);

  if (!destination) {
    notFound();
  }

  const relatedPackages = (await getPackages()).filter((p) =>
    destination.packageSlugs.includes(p.slug),
  );

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[70vh] items-center pt-20">
        <AmbientVideo
          src={resources.sky.heroVideo}
          poster={resources.sky.heroPoster}
        />
        <div className="from-void via-void/60 absolute inset-0 bg-gradient-to-t to-transparent" />
        <div className="relative mx-auto max-w-4xl px-6 py-24 text-center">
          <p className="text-gold text-xs font-semibold tracking-[0.3em] uppercase">
            {destination.country}
          </p>
          <h1 className="font-display text-ivory mt-4 text-4xl sm:text-5xl lg:text-6xl">
            {destination.name}
          </h1>
          <p className="text-ivory/70 mx-auto mt-6 max-w-2xl text-lg leading-relaxed">
            {destination.shortDescription}
          </p>
        </div>
      </section>

      {/* Breadcrumb */}
      <Section background="default" spacing="small">
        <Container>
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Destinations", href: "/destinations" },
              { label: destination.name },
            ]}
          />
        </Container>
      </Section>

      {/* About */}
      <Section background="default" spacing="medium">
        <Container>
          <h2 className="font-display text-ivory text-2xl">
            About {destination.name}
          </h2>
          <GoldLine className="mt-4" />
          <p className="text-muted mt-6 max-w-3xl text-base leading-relaxed sm:text-lg">
            {destination.about}
          </p>
        </Container>
      </Section>

      {/* Why Visit */}
      <Section background="dark" spacing="medium">
        <Container>
          <h2 className="font-display text-ivory text-2xl">Why Visit</h2>
          <GoldLine className="mt-4" />
          <ul className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {destination.whyVisit.map((item) => (
              <li
                key={item}
                className="text-ivory/80 flex items-start gap-3 text-sm"
              >
                <ChevronRight
                  className="text-gold mt-0.5 h-4 w-4 shrink-0"
                  aria-hidden="true"
                />
                {item}
              </li>
            ))}
          </ul>
        </Container>
      </Section>

      {/* Experiences */}
      <Section background="default" spacing="medium">
        <Container>
          <h2 className="font-display text-ivory text-2xl">
            Adventure Experiences
          </h2>
          <GoldLine className="mt-4" />
          <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2">
            {destination.experiences.map((experience) => (
              <div
                key={experience}
                className="border-gold/20 bg-coal/50 text-muted rounded-md border p-6 text-sm"
              >
                {experience}
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* Packages */}
      {relatedPackages.length > 0 ? (
        <Section background="dark" spacing="large">
          <Container>
            <h2 className="font-display text-ivory text-2xl">
              Available Packages
            </h2>
            <GoldLine className="mt-4" />
            <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
              {relatedPackages.map((pkg) => (
                <Link
                  key={pkg.slug}
                  href={`/packages/${pkg.slug}`}
                  className="group block"
                >
                  <div className="border-gold/20 bg-coal relative aspect-[4/3] overflow-hidden rounded-md border">
                    <Image
                      src={pkg.image}
                      alt={pkg.name}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="from-void/80 absolute inset-0 bg-gradient-to-t to-transparent" />
                    <div className="absolute right-4 bottom-4 left-4">
                      <h3 className="font-display text-ivory text-xl">
                        {pkg.name}
                      </h3>
                      <p className="text-gold mt-1 text-xs">{pkg.price}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </Container>
        </Section>
      ) : null}

      {/* Gallery */}
      <Section background="default" spacing="large">
        <Container>
          <h2 className="font-display text-ivory text-2xl">Gallery</h2>
          <GoldLine className="mt-4" />
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {destination.gallery.map((image) => (
              <div
                key={image.src}
                className="border-gold/20 bg-coal relative aspect-square overflow-hidden rounded-md border"
              >
                <Image
                  src={image.src}
                  alt={image.alt}
                  fill
                  sizes="(max-width: 768px) 50vw, 33vw"
                  className="object-cover"
                />
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* Travel Info */}
      <Section background="dark" spacing="medium">
        <Container>
          <h2 className="font-display text-ivory text-2xl">
            Travel Information
          </h2>
          <GoldLine className="mt-4" />
          <div className="mt-8 grid grid-cols-2 gap-6 sm:grid-cols-4">
            <div>
              <p className="text-gold text-xs tracking-widest uppercase">
                Best Time
              </p>
              <p className="text-ivory/80 mt-2 text-sm">
                {destination.travelInfo.bestTime}
              </p>
            </div>
            <div>
              <p className="text-gold text-xs tracking-widest uppercase">
                Language
              </p>
              <p className="text-ivory/80 mt-2 text-sm">
                {destination.travelInfo.language}
              </p>
            </div>
            <div>
              <p className="text-gold text-xs tracking-widest uppercase">
                Currency
              </p>
              <p className="text-ivory/80 mt-2 text-sm">
                {destination.travelInfo.currency}
              </p>
            </div>
            <div>
              <p className="text-gold text-xs tracking-widest uppercase">
                Visa
              </p>
              <p className="text-ivory/80 mt-2 text-sm">
                {destination.travelInfo.visa}
              </p>
            </div>
          </div>
        </Container>
      </Section>

      {/* FAQs */}
      <Section background="default" spacing="large">
        <Container>
          <h2 className="font-display text-ivory text-2xl">
            Frequently Asked Questions
          </h2>
          <GoldLine className="mt-4" />
          <div className="mt-12 space-y-8">
            {destination.faqs.map((faq) => (
              <div key={faq.question}>
                <h3 className="font-display text-ivory text-lg">
                  {faq.question}
                </h3>
                <p className="text-muted mt-2 text-sm leading-relaxed">
                  {faq.answer}
                </p>
              </div>
            ))}
          </div>
        </Container>
      </Section>

      {/* Final CTA */}
      <Section background="dark" spacing="large">
        <div className="mx-auto max-w-2xl text-center">
          <Link
            href="/contact"
            className="bg-gold hover:bg-gold-bright mt-8 inline-flex items-center justify-center rounded-sm px-8 py-3.5 text-sm font-semibold tracking-widest text-black uppercase transition-all duration-300 hover:shadow-[0_0_30px_rgba(212,175,55,0.35)]"
          >
            Contact Us
          </Link>
        </div>
      </Section>
    </>
  );
}
