import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, MapPin, Users } from "lucide-react";
import { Section } from "@/components/sections/Section";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Container } from "@/components/ui/Container";
import { Badge } from "@/components/ui/Badge";
import { GoldLine } from "@/components/ui/GoldLine";
import { resources } from "@/config/resources";
import { AmbientVideo } from "@/components/ui/AmbientVideo";
import { AdventureExperience } from "@/components/sections/AdventureExperience";
import { WhatsAppEnquiryButton } from "@/components/cards/WhatsAppEnquiryButton";
import { getAdventure, getAdventures } from "@/services/catalogue";
export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const adventure = await getAdventure(slug);

  if (!adventure) {
    return { title: "Adventure Not Found" };
  }

  return {
    title: adventure.title,
    description: adventure.shortDescription,
    alternates: { canonical: `/adventures/${slug}` },
  };
}

export default async function AdventurePage({ params }: Props) {
  const { slug } = await params;
  const adventure = await getAdventure(slug);

  if (!adventure) {
    notFound();
  }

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
          <Badge className="mb-4">{adventure.categoryLabel}</Badge>
          <h1 className="font-display text-ivory text-4xl sm:text-5xl lg:text-6xl">
            {adventure.title}
          </h1>
          <p className="text-ivory/70 mx-auto mt-6 max-w-2xl text-lg leading-relaxed">
            {adventure.description}
          </p>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <WhatsAppEnquiryButton
              name={adventure.title}
              path={`/adventures/${adventure.slug}`}
              destination={adventure.location}
              duration={adventure.duration}
            />
            <Link
              href="/contact"
              className="border-gold/40 text-ivory hover:bg-gold/10 hover:text-gold inline-flex items-center justify-center rounded-sm border px-8 py-3.5 text-sm font-semibold tracking-widest uppercase transition-all duration-300"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </section>

      {/* Breadcrumb */}
      <Section background="default" spacing="small">
        <Container>
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Adventures", href: "/adventures" },
              { label: adventure.title },
            ]}
          />
        </Container>
      </Section>

      {/* Details */}
      <Section background="default" spacing="medium">
        <Container>
          <div className="text-ivory/50 grid grid-cols-2 gap-4 text-xs tracking-widest uppercase sm:grid-cols-4 sm:gap-6 sm:text-sm">
            <div className="flex items-center gap-2">
              <Clock className="text-gold h-4 w-4" aria-hidden="true" />
              <span>{adventure.duration}</span>
            </div>
            <div className="flex items-center gap-2">
              <Badge className="text-xs">{adventure.difficulty}</Badge>
            </div>
            <div className="flex items-center gap-2">
              <Users className="text-gold h-4 w-4" aria-hidden="true" />
              <span>{adventure.ageLimit}</span>
            </div>
            <div className="flex items-center gap-2">
              <MapPin className="text-gold h-4 w-4" aria-hidden="true" />
              <span>{adventure.location}</span>
            </div>
          </div>
        </Container>
      </Section>

      {/* Overview */}
      <Section background="default" spacing="medium">
        <Container>
          <h2 className="font-display text-ivory text-2xl">Overview</h2>
          <GoldLine className="mt-4" />
          <p className="text-muted mt-6 max-w-3xl text-base leading-relaxed sm:text-lg">
            {adventure.overview}
          </p>
        </Container>
      </Section>

      {/* Experience Timeline */}
      <Section background="dark" spacing="large">
        <h2 className="font-display text-ivory text-2xl">Your Experience</h2>
        <GoldLine className="mt-4" />
        <AdventureExperience steps={adventure.experience} />
      </Section>

      {/* Safety & Requirements */}
      <Section background="default" spacing="large">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-ivory text-2xl">Safety</h2>
            <GoldLine className="mt-4" />
            <ul className="mt-6 space-y-3">
              {adventure.safety.map((item, index) => (
                <li
                  key={index}
                  className="text-muted flex items-start gap-3 text-sm"
                >
                  <span
                    aria-hidden="true"
                    className="bg-gold/60 mt-2 h-px w-4 shrink-0"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
          <div>
            <h2 className="font-display text-ivory text-2xl">Requirements</h2>
            <GoldLine className="mt-4" />
            <ul className="mt-6 space-y-3">
              {adventure.requirements.map((item, index) => (
                <li
                  key={index}
                  className="text-muted flex items-start gap-3 text-sm"
                >
                  <span
                    aria-hidden="true"
                    className="bg-gold/60 mt-2 h-px w-4 shrink-0"
                  />
                  {item}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </Section>

      {/* Gallery */}
      <Section background="dark" spacing="large">
        <h2 className="font-display text-ivory text-2xl">Gallery</h2>
        <GoldLine className="mt-4" />
        <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3">
          {adventure.gallery.map((image) => (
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
      </Section>

      {/* Related Adventures */}
      {adventure.relatedSlugs.length > 0 ? (
        <Section background="default" spacing="large">
          <h2 className="font-display text-ivory text-2xl">
            Related Adventures
          </h2>
          <GoldLine className="mt-4" />
          <div className="mt-12 grid grid-cols-1 gap-6 sm:grid-cols-3">
            {(await getAdventures())
              .filter((a) => adventure.relatedSlugs.includes(a.slug))
              .map((related) => (
                <Link
                  key={related.slug}
                  href={`/adventures/${related.slug}`}
                  className="group block"
                >
                  <div className="border-gold/20 bg-coal relative aspect-[4/3] overflow-hidden rounded-md border">
                    <Image
                      src={related.image}
                      alt={related.title}
                      fill
                      sizes="(max-width: 768px) 100vw, 33vw"
                      className="object-cover transition-transform duration-500 group-hover:scale-105"
                    />
                    <div className="from-void/80 absolute inset-0 bg-gradient-to-t to-transparent" />
                    <div className="absolute right-4 bottom-4 left-4">
                      <span className="font-display text-gold/70 text-2xl">
                        {related.number}
                      </span>
                      <h3 className="font-display text-ivory mt-1 text-xl">
                        {related.title}
                      </h3>
                    </div>
                  </div>
                </Link>
              ))}
          </div>
        </Section>
      ) : null}

      {/* Final CTA */}
      <Section background="dark" spacing="large">
        <div className="mx-auto max-w-2xl text-center">
          <h2 className="font-display text-ivory text-3xl sm:text-4xl">
            Ready for your adventure?
          </h2>
          <div className="mt-8 flex flex-col items-center justify-center gap-4 sm:flex-row">
            <WhatsAppEnquiryButton
              name={adventure.title}
              path={`/adventures/${adventure.slug}`}
              destination={adventure.location}
              duration={adventure.duration}
            />
            <Link
              href="/contact"
              className="border-gold/40 text-ivory hover:bg-gold/10 hover:text-gold inline-flex items-center justify-center rounded-sm border px-8 py-3.5 text-sm font-semibold tracking-widest uppercase transition-all duration-300"
            >
              Contact Us
            </Link>
          </div>
        </div>
      </Section>
    </>
  );
}
