import type { Metadata } from "next";
import { pageMetadata } from "@/lib/metadata";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Clock, Users, MapPin, ChevronRight } from "lucide-react";
import { Section } from "@/components/sections/Section";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Container } from "@/components/ui/Container";
import { GoldLine } from "@/components/ui/GoldLine";
import { Badge } from "@/components/ui/Badge";
import { PackageItinerary } from "@/components/sections/PackageItinerary";
import { WhatsAppEnquiryButton } from "@/components/cards/WhatsAppEnquiryButton";
import { getPackage } from "@/services/catalogue";
export const dynamic = "force-dynamic";

interface Props {
  params: Promise<{ slug: string }>;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const pkg = await getPackage(slug);

  if (!pkg) {
    return { title: "Package Not Found" };
  }

  return pageMetadata(pkg.name, pkg.description, `/packages/${slug}`);
}

export default async function PackagePage({ params }: Props) {
  const { slug } = await params;
  const pkg = await getPackage(slug);

  if (!pkg) {
    notFound();
  }

  return (
    <>
      {/* Hero */}
      <section className="relative flex min-h-[70vh] items-center pt-20">
        <Image
          src={pkg.image}
          alt=""
          fill
          priority
          sizes="100vw"
          className="object-cover"
        />
        <div className="from-void via-void/80 to-void/60 absolute inset-0 bg-gradient-to-t" />
        <div className="relative mx-auto max-w-4xl px-6 py-24 text-center">
          {pkg.popular ? <Badge className="mb-4">Popular</Badge> : null}
          <h1 className="font-display text-ivory text-4xl sm:text-5xl lg:text-6xl">
            {pkg.name}
          </h1>
          <p className="text-ivory/70 mx-auto mt-6 max-w-2xl text-lg leading-relaxed">
            {pkg.description}
          </p>
          <div className="text-ivory/60 mt-6 flex flex-wrap items-center justify-center gap-6 text-sm">
            <span className="inline-flex items-center gap-2">
              <MapPin className="text-gold h-4 w-4" aria-hidden="true" />
              {pkg.destination}
            </span>
            <span className="inline-flex items-center gap-2">
              <Clock className="text-gold h-4 w-4" aria-hidden="true" />
              {pkg.duration}
            </span>
            <span className="inline-flex items-center gap-2">
              <Users className="text-gold h-4 w-4" aria-hidden="true" />
              {pkg.groupSize}
            </span>
          </div>
          <p className="text-ivory mt-6 text-sm">
            Indicative starting estimate: {pkg.price} {pkg.currency}. Confirm
            the current quote, inclusions and availability with our team.
          </p>
          <div className="mt-6">
            <WhatsAppEnquiryButton
              name={pkg.name}
              path={`/packages/${pkg.slug}`}
              destination={pkg.destination}
              duration={pkg.duration}
              price={`${pkg.price} ${pkg.currency ?? ""}`}
            />
          </div>
          <p className="text-ivory/80 mt-3 text-sm">
            No online payment. Finalize your package and payment arrangements on
            WhatsApp.
          </p>
        </div>
      </section>

      {/* Breadcrumb */}
      <Section background="default" spacing="small">
        <Container>
          <Breadcrumb
            items={[
              { label: "Home", href: "/" },
              { label: "Packages", href: "/packages" },
              { label: pkg.name },
            ]}
          />
        </Container>
      </Section>

      {/* Booking Card + Overview */}
      <Section background="default" spacing="medium">
        <Container>
          <div className="grid grid-cols-1 gap-12 lg:grid-cols-3">
            {/* Overview */}
            <div className="lg:col-span-2">
              <h2 className="font-display text-ivory text-2xl">Overview</h2>
              <GoldLine className="mt-4" />
              <p className="text-muted mt-6 max-w-3xl text-base leading-relaxed sm:text-lg">
                {pkg.overview}
              </p>
            </div>

            {/* Booking Card */}
            <div className="lg:col-span-1">
              <div className="border-gold/25 bg-void/60 rounded-md border p-8">
                <p className="text-muted text-xs tracking-widest uppercase">
                  Indicative starting estimate
                </p>
                <p className="font-display text-gold mt-2 text-4xl">
                  {pkg.price}
                </p>
                <p className="text-ivory/80 mt-2 text-sm">
                  Currency: {pkg.currency}. Request a current quote before
                  payment.
                </p>
                <div className="text-ivory/80 mt-6 space-y-3 text-sm">
                  <div className="flex items-center gap-2">
                    <Clock className="text-gold h-4 w-4" aria-hidden="true" />
                    {pkg.duration}
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="text-gold h-4 w-4" aria-hidden="true" />
                    {pkg.groupSize}
                  </div>
                  <div className="flex items-center gap-2">
                    <MapPin className="text-gold h-4 w-4" aria-hidden="true" />
                    {pkg.destination}
                  </div>
                </div>
                <div className="mt-8">
                  <WhatsAppEnquiryButton
                    name={pkg.name}
                    path={`/packages/${pkg.slug}`}
                    destination={pkg.destination}
                    duration={pkg.duration}
                    price={pkg.price}
                    className="w-full"
                  />
                  <p className="text-muted mt-3 text-sm leading-relaxed">
                    Chat with our team to confirm dates, customize your package
                    and arrange payment.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </Container>
      </Section>

      {/* Itinerary + Includes / Excludes */}
      <Section background="dark" spacing="large">
        <Container>
          <h2 className="font-display text-ivory text-2xl">
            Complete Itinerary
          </h2>
          <GoldLine className="mt-4" />
          <PackageItinerary
            itinerary={pkg.itinerary}
            includes={pkg.includes}
            excludes={pkg.excludes}
          />
        </Container>
      </Section>

      {/* Requirements */}
      <Section background="dark" spacing="medium">
        <Container>
          <h2 className="font-display text-ivory text-2xl">Requirements</h2>
          <GoldLine className="mt-4" />
          <ul className="mt-6 space-y-3">
            {pkg.requirements.map((item) => (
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

      {pkg.expenses ? (
        <Section background="dark" spacing="medium">
          <h2 className="font-display text-ivory text-2xl">
            Historical programme cost breakdown
          </h2>
          <p className="text-ivory/80 mt-3 max-w-3xl text-sm leading-relaxed">
            This source estimate includes 2024 licence pricing and is not a
            current quote. INR and RUB figures are historical estimates, not a
            live currency conversion. Ask our team to reconfirm supplier prices,
            exchange assumptions and inclusions before payment. Repeat jumps may
            cost extra.
          </p>
          <div className="mt-8 grid gap-4 md:grid-cols-2">
            {pkg.expenses.map((expense) => (
              <div
                key={expense.category}
                className="border-gold/20 bg-void rounded-md border p-5"
              >
                <h3 className="text-ivory font-semibold">{expense.category}</h3>
                <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                  <div>
                    <dt className="text-ivory/70">RUB estimate</dt>
                    <dd className="text-gold mt-1">
                      {expense.rub.toLocaleString("en-IN")} RUB
                    </dd>
                  </div>
                  <div>
                    <dt className="text-ivory/70">INR estimate</dt>
                    <dd className="text-gold mt-1">
                      {expense.inr.toLocaleString("en-IN")} INR
                    </dd>
                  </div>
                </dl>
                <p className="text-ivory/80 mt-3 text-sm leading-relaxed">
                  {expense.note}
                </p>
              </div>
            ))}
          </div>
          <p className="text-ivory/80 mt-6 text-sm">
            Total of listed estimates:{" "}
            {pkg.expenses
              .reduce((sum, row) => sum + row.inr, 0)
              .toLocaleString("en-IN")}{" "}
            INR /{" "}
            {pkg.expenses
              .reduce((sum, row) => sum + row.rub, 0)
              .toLocaleString("en-IN")}{" "}
            RUB. Final pricing requires a fresh quote.
          </p>
        </Section>
      ) : null}

      {/* Cancellation Policy */}
      <Section background="default" spacing="medium">
        <Container>
          <h2 className="font-display text-ivory text-2xl">
            Cancellation Policy
          </h2>
          <GoldLine className="mt-4" />
          <p className="text-muted mt-6 max-w-3xl text-base leading-relaxed sm:text-lg">
            {pkg.cancellationPolicy}
          </p>
        </Container>
      </Section>

      {/* Gallery */}
      <Section background="dark" spacing="large">
        <Container>
          <h2 className="font-display text-ivory text-2xl">Gallery</h2>
          <GoldLine className="mt-4" />
          <div className="mt-12 grid grid-cols-2 gap-4 sm:grid-cols-3">
            {pkg.gallery.map((image) => (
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

      {/* Programme planning */}
      <Section background="default" spacing="large">
        <Container>
          <h2 className="font-display text-ivory text-2xl">Before You Book</h2>
          <GoldLine className="mt-4" />
          <p className="text-muted mt-6 max-w-3xl">
            Confirm your dates, group size, suitability, travel documents and
            any equipment requirements with our team before payment. Activity
            schedules depend on weather, operator availability and participant
            readiness. We will help you finalize the applicable inclusions and
            terms on WhatsApp.
          </p>
        </Container>
      </Section>

      {/* Final CTA */}
      <Section background="dark" spacing="large">
        <div className="mx-auto max-w-2xl text-center">
          <Link
            href={`/contact?interest=${encodeURIComponent(`package:${pkg.slug}`)}`}
            className="bg-gold hover:bg-gold-bright mt-8 inline-flex items-center justify-center rounded-sm px-8 py-3.5 text-sm font-semibold tracking-widest text-black uppercase transition-all duration-300 hover:shadow-[0_0_30px_rgba(212,175,55,0.35)]"
          >
            Contact Us
          </Link>
        </div>
      </Section>
    </>
  );
}
