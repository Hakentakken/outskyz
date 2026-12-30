import Image from "next/image";
import Link from "next/link";
import {
  InstagramIcon,
  WhatsAppIcon,
  YoutubeIcon,
} from "@/components/ui/SocialIcon";
import { resources } from "@/config/resources";
import { siteConfig } from "@/config/site";
import { Container } from "@/components/ui/Container";
import { Divider } from "@/components/ui/Divider";
import { adventures } from "@/data/adventures";

const FOOTER_DESCRIPTION =
  "Curating unforgettable adventure experiences across the world.";

const columnHeadingClass =
  "text-xs font-semibold uppercase tracking-[0.3em] text-gold";

const linkClass =
  "inline-block py-1 text-sm text-ivory/70 transition-colors duration-300 hover:text-gold";

const socialClass =
  "flex h-11 w-11 items-center justify-center rounded-sm border border-gold/40 text-gold transition-all duration-300 hover:bg-gold hover:text-black hover:shadow-[0_0_24px_rgba(212,175,55,0.3)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

/**
 * Global footer — three bands.
 *
 * 1. Brand statement + newsletter capture (the old layout had no signup at
 *    all, despite it being tracked as a known TODO).
 * 2. Four link columns: Experiences, Destinations, Company, Contact.
 * 3. Legal bar: copyright, policy links.
 *
 * Social URLs are placeholders — see "Known TODOs" in the README.
 */
export function Footer() {
  return (
    <footer className="border-gold/25 bg-coal border-t">
      {/* Band 1 — brand + newsletter */}
      <Container className="pt-16 pb-12">
        <div className="grid gap-10 lg:grid-cols-[1.05fr_0.95fr] lg:items-end">
          <div>
            <Link
              href="/"
              aria-label={`${siteConfig.name} — home`}
              className="group inline-flex items-center gap-3"
            >
              <Image
                src={resources.logo}
                alt={`${siteConfig.name} logo`}
                width={180}
                height={60}
                className="h-14 w-auto brightness-110 transition-all duration-300 group-hover:scale-[1.035] group-hover:brightness-125 group-hover:drop-shadow-[0_0_16px_rgba(70,181,255,0.45)]"
              />
            </Link>
            <p className="text-gold mt-5 text-xs font-semibold tracking-[0.25em] uppercase">
              {siteConfig.tagline}
            </p>
            <p className="text-muted mt-3 max-w-md text-sm leading-relaxed">
              {FOOTER_DESCRIPTION}
            </p>
          </div>

          <div className="lg:border-gold/15 lg:border-l lg:pl-10">
            <h2 className={columnHeadingClass}>Plan with our team</h2>
            <p className="text-ivory/80 mt-4 text-sm leading-relaxed">
              Choose your experience, confirm the details and arrange payment
              with us on WhatsApp.
            </p>
            <a
              href={siteConfig.contact.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="border-gold/40 text-gold mt-5 inline-flex min-h-11 items-center rounded-sm border px-5 py-3 text-sm"
            >
              Start a WhatsApp enquiry
              <span className="sr-only"> (opens in a new tab)</span>
            </a>
          </div>
        </div>

        <Divider className="mt-12" />
      </Container>

      {/* Band 2 — link columns */}
      <Container className="pb-14">
        <div className="grid grid-cols-1 gap-10 sm:grid-cols-2 lg:grid-cols-4">
          {/* Experiences */}
          <nav aria-label="Footer — Experiences">
            <h2 className={columnHeadingClass}>Experiences</h2>
            <ul className="mt-5 space-y-2.5">
              {adventures.map((adventure) => (
                <li key={adventure.slug}>
                  <Link
                    href={`/adventures/${adventure.slug}`}
                    className={linkClass}
                  >
                    {adventure.title}
                  </Link>
                </li>
              ))}
              <li className="pt-2">
                <Link
                  href="/adventures"
                  className="text-gold hover:text-gold-bright inline-block py-2 text-sm font-semibold transition-colors duration-300"
                >
                  View All →
                </Link>
              </li>
            </ul>
          </nav>

          {/* Destinations */}
          <nav aria-label="Footer — Destinations">
            <h2 className={columnHeadingClass}>Destinations</h2>
            <ul className="mt-5 space-y-2.5">
              {siteConfig.navigation.destinations.map((destination) => (
                <li key={destination.href}>
                  <Link href={destination.href} className={linkClass}>
                    {destination.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Company */}
          <nav aria-label="Footer — Company">
            <h2 className={columnHeadingClass}>Company</h2>
            <ul className="mt-5 space-y-2.5">
              {siteConfig.navigation.company.map((item) => (
                <li key={item.href}>
                  <Link href={item.href} className={linkClass}>
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Contact + socials */}
          <div>
            <h2 className={columnHeadingClass}>Contact</h2>
            <ul className="text-ivory/70 mt-5 space-y-3 text-sm">
              <li>
                <a
                  href={`mailto:${siteConfig.contact.email}`}
                  className="hover:text-gold focus-visible:outline-gold inline-flex min-h-11 items-center text-sm break-all transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  {siteConfig.contact.email}
                </a>
              </li>
              <li>
                <a
                  href={`tel:${siteConfig.contact.phone}`}
                  className="hover:text-gold focus-visible:outline-gold inline-flex min-h-11 items-center text-sm transition-colors duration-300 focus-visible:outline-2 focus-visible:outline-offset-2"
                >
                  {siteConfig.contact.phoneDisplay}
                </a>
              </li>
              <li className="text-muted">{siteConfig.contact.address}</li>
            </ul>

            <div className="mt-6 flex items-center gap-3">
              <a
                href={siteConfig.contact.whatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                aria-label={`Inquire about ${siteConfig.name} packages on WhatsApp (opens in a new tab)`}
                className={socialClass}
              >
                <WhatsAppIcon className="h-4 w-4" />
              </a>
              {siteConfig.socials.instagram && (
                <a
                  href={siteConfig.socials.instagram}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${siteConfig.name} on Instagram`}
                  className={socialClass}
                >
                  <InstagramIcon className="h-4 w-4" />
                </a>
              )}
              {siteConfig.socials.youtube && (
                <a
                  href={siteConfig.socials.youtube}
                  target="_blank"
                  rel="noopener noreferrer"
                  aria-label={`${siteConfig.name} on YouTube`}
                  className={socialClass}
                >
                  <YoutubeIcon className="h-4 w-4" />
                </a>
              )}
            </div>
          </div>
        </div>
      </Container>

      {/* Band 3 — legal bar */}
      <div className="border-gold/15 bg-void/40 border-t">
        <Container className="text-muted flex flex-col items-center justify-between gap-4 pt-6 pb-24 text-xs sm:flex-row sm:py-6">
          <p>
            © {new Date().getFullYear()} {siteConfig.name}. All rights reserved.
          </p>
          <nav aria-label="Legal" className="sm:mr-16">
            <ul className="flex flex-wrap items-center justify-center gap-x-6 gap-y-2">
              {siteConfig.navigation.legal.map((item) => (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    className="hover:text-gold inline-block py-1.5 transition-colors duration-300"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
        </Container>
      </div>
    </footer>
  );
}
