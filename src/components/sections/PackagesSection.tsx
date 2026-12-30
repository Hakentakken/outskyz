import { WhatsAppEnquiryButton } from "@/components/cards/WhatsAppEnquiryButton";
import { MapPin, Clock } from "lucide-react";
import Link from "next/link";
import { Section } from "@/components/sections/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Badge } from "@/components/ui/Badge";
import { Reveal } from "@/components/ui/Reveal";
import { getPackages } from "@/services/catalogue";

type AnimationType =
  "fade-up" | "fade-in" | "scale-in" | "slide-left" | "slide-right" | "none";

/**
 * Section 5 - Featured Packages.
 *
 * Three price cards that land one after another (90ms apart), so the eye reads
 * them as a set rather than a wall. The reveal wrapper is separate from the
 * card itself because `.reveal` owns transform/opacity through unlayered CSS,
 * which outranks Tailwind utilities - the card keeps its own hover lift.
 */
export async function PackagesSection({
  animate,
  animateDelay,
}: { animate?: AnimationType; animateDelay?: number } = {}) {
  const packages = await getPackages();
  return (
    <Section
      background="dark"
      spacing="medium"
      animate={animate}
      animateDelay={animateDelay}
    >
      <SectionHeading
        eyebrow="Popular Packages"
        title="Featured Adventures"
        align="center"
      />

      <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-3">
        {packages.slice(0, 3).map((pkg, index) => (
          <Reveal key={pkg.slug} delay={index * 90}>
            <div className="group border-gold/30 bg-void/60 hover:border-gold/50 relative flex h-full flex-col rounded-md border p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_6px_32px_rgba(212,175,55,0.08)]">
              {pkg.popular ? (
                <Badge className="absolute -top-3 right-6">Popular</Badge>
              ) : null}

              <h3 className="font-display text-ivory text-2xl leading-tight">
                {pkg.name}
              </h3>
              <p className="text-ivory/65 mt-3 text-sm leading-relaxed">
                {pkg.description}
              </p>

              <div className="text-ivory/60 mt-5 flex flex-wrap gap-4 text-xs">
                <span className="inline-flex items-center gap-1.5">
                  <Clock className="text-gold h-4 w-4" aria-hidden="true" />
                  {pkg.duration}
                </span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPin className="text-gold h-4 w-4" aria-hidden="true" />
                  {pkg.destination}
                </span>
              </div>

              <div className="border-gold/15 mt-6 border-t pt-6">
                <p className="text-muted text-xs tracking-widest uppercase">
                  Starting from
                </p>
                <p className="font-display text-gold mt-1 text-2xl sm:text-3xl">
                  {pkg.price}
                </p>
                <p className="text-ivory/80 mt-2 text-xs">
                  {pkg.currency} estimate. Confirm current price and inclusions
                  on WhatsApp.
                </p>
              </div>

              <ul className="mt-6 flex-1 space-y-3">
                {pkg.highlights.slice(0, 3).map((feature) => (
                  <li
                    key={feature}
                    className="text-ivory/80 flex items-start gap-3 text-sm"
                  >
                    <span
                      aria-hidden="true"
                      className="bg-gold/60 mt-2 h-px w-4 shrink-0"
                    />
                    {feature}
                  </li>
                ))}
              </ul>

              <div
                aria-hidden="true"
                className="via-gold/40 absolute inset-x-0 bottom-0 bottom-3 h-px bg-gradient-to-r from-transparent to-transparent"
              />
              <div className="mt-8 flex flex-col gap-3">
                <WhatsAppEnquiryButton
                  name={pkg.name}
                  path={`/packages/${pkg.slug}`}
                  destination={pkg.destination}
                  duration={pkg.duration}
                  price={pkg.price}
                  className="w-full"
                />
                <Link
                  href={`/packages/${pkg.slug}`}
                  className="border-gold/30 text-gold hover:bg-gold/10 inline-flex min-h-11 items-center justify-center rounded-sm border px-4 py-2 text-sm font-semibold transition-colors"
                >
                  View package details
                </Link>
              </div>
            </div>
          </Reveal>
        ))}
      </div>
      <Link
        href="/packages"
        className="text-gold mt-8 inline-flex min-h-11 items-center underline underline-offset-4"
      >
        View all packages
      </Link>
    </Section>
  );
}
