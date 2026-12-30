"use client";

import { WhatsAppEnquiryButton } from "@/components/cards/WhatsAppEnquiryButton";
import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Clock, MapPin } from "lucide-react";
import { Section } from "@/components/sections/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Container } from "@/components/ui/Container";
import { type Package, packageFilters } from "@/data/packages";
import { fadeUp, staggerContainer, fadeUpViewport } from "@/lib/animations";

export default function PackagesList({ packages }: { packages: Package[] }) {
  const [destination, setDestination] = useState("All");
  const [duration, setDuration] = useState("All");
  const [priceRange, setPriceRange] = useState("All");
  const [adventureType, setAdventureType] = useState("All");
  const filtered = packages.filter(
    (p) =>
      (destination === "All" || p.destination.includes(destination)) &&
      (duration === "All" ||
        (duration === "1-3 days"
          ? p.durationDays <= 3
          : duration === "4-7 days"
            ? p.durationDays >= 4 && p.durationDays <= 7
            : p.durationDays >= 8)) &&
      (adventureType === "All" ||
        p.adventureType.toLowerCase() === adventureType.toLowerCase()) &&
      (priceRange === "All" ||
        (p.currency === "INR" &&
          p.numericPrice != null &&
          (priceRange === packageFilters.priceRanges[1]
            ? p.numericPrice < 150000
            : priceRange === packageFilters.priceRanges[2]
              ? p.numericPrice >= 150000 && p.numericPrice < 300000
              : p.numericPrice >= 300000))),
  );
  return (
    <>
      <Section background="default" spacing="small">
        <Container>
          <Breadcrumb
            items={[{ label: "Home", href: "/" }, { label: "Packages" }]}
          />
          <div className="border-gold/15 bg-coal/40 mt-5 grid grid-cols-1 gap-4 rounded-md border p-4 sm:grid-cols-4">
            <div>
              <label
                htmlFor="filter-destination"
                className="text-gold mb-2 block text-xs tracking-widest uppercase"
              >
                Destination
              </label>
              <select
                id="filter-destination"
                value={destination}
                onChange={(e) => setDestination(e.target.value)}
                className="border-gold/30 bg-void/50 text-ivory focus:border-gold w-full rounded-sm border px-4 py-2 text-sm outline-none"
              >
                {["All", ...new Set(packages.map((p) => p.destination))].map(
                  (d) => (
                    <option key={d} value={d}>
                      {d}
                    </option>
                  ),
                )}
              </select>
            </div>
            <div>
              <label
                htmlFor="filter-duration"
                className="text-gold mb-2 block text-xs tracking-widest uppercase"
              >
                Duration
              </label>
              <select
                id="filter-duration"
                value={duration}
                onChange={(e) => setDuration(e.target.value)}
                className="border-gold/30 bg-void/50 text-ivory focus:border-gold w-full rounded-sm border px-4 py-2 text-sm outline-none"
              >
                {packageFilters.durations.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="filter-price"
                className="text-gold mb-2 block text-xs tracking-widest uppercase"
              >
                Price (INR packages)
              </label>
              <select
                id="filter-price"
                value={priceRange}
                onChange={(e) => setPriceRange(e.target.value)}
                className="border-gold/30 bg-void/50 text-ivory focus:border-gold w-full rounded-sm border px-4 py-2 text-sm outline-none"
              >
                {packageFilters.priceRanges.map((p) => (
                  <option key={p} value={p}>
                    {p}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label
                htmlFor="filter-type"
                className="text-gold mb-2 block text-xs tracking-widest uppercase"
              >
                Adventure Type
              </label>
              <select
                id="filter-type"
                value={adventureType}
                onChange={(e) => setAdventureType(e.target.value)}
                className="border-gold/30 bg-void/50 text-ivory focus:border-gold w-full rounded-sm border px-4 py-2 text-sm outline-none"
              >
                {packageFilters.adventureTypes.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </Container>
      </Section>

      {/* Package Cards */}
      <Section background="default" spacing="large">
        <SectionHeading
          eyebrow="Packages"
          title="Featured Adventures"
          align="center"
        />

        {filtered.length === 0 && (
          <p className="text-muted mt-8" role="status">
            No packages match these filters.
          </p>
        )}
        <motion.div
          className="mt-16 grid grid-cols-1 gap-6 md:grid-cols-3"
          variants={staggerContainer}
          {...fadeUpViewport}
        >
          {filtered.map((pkg) => (
            <motion.div
              key={pkg.slug}
              variants={fadeUp}
              className="group border-gold/25 bg-void/60 hover:border-gold/50 flex flex-col rounded-md border p-8 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_8px_40px_rgba(212,175,55,0.1)]"
            >
              {pkg.popular ? (
                <span className="bg-gold absolute -top-3 right-6 rounded-sm px-3 py-1 text-xs font-semibold tracking-widest text-black uppercase">
                  Popular
                </span>
              ) : null}

              <h3 className="font-display text-ivory text-2xl">{pkg.name}</h3>
              <p className="text-muted mt-3 text-sm leading-relaxed">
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
                <p className="font-display text-gold mt-1 text-3xl">
                  {pkg.price}
                </p>
                <p className="text-ivory/80 mt-2 text-xs">
                  {pkg.currency} estimate. Confirm current price and inclusions
                  on WhatsApp.
                </p>
              </div>

              <ul className="mt-6 flex-1 space-y-3">
                {pkg.highlights.map((feature) => (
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
            </motion.div>
          ))}
        </motion.div>
      </Section>
    </>
  );
}
