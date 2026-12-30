"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Mail, Phone, MapPin } from "lucide-react";
import { PageHero } from "@/components/sections/PageHero";
import { images } from "@/config/images";
import { Section } from "@/components/sections/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Breadcrumb } from "@/components/ui/Breadcrumb";
import { Container } from "@/components/ui/Container";
import { WhatsAppIcon } from "@/components/ui/SocialIcon";
import { siteConfig } from "@/config/site";
import { enquiryInterests, isAerialEnquiry } from "@/config/enquiries";
import { whatsappDraftUrl } from "@/lib/whatsapp";
import { fadeUp, staggerContainer, fadeUpViewport } from "@/lib/animations";

export default function ContactForm({
  initialInterest = "",
}: {
  initialInterest?: string;
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    interest: initialInterest,
    eventDate: "",
    location: "",
    travellers: "",
    occasion: "",
    website: "",
    message: "",
  });

  const [feedback, setFeedback] = useState("");
  const aerial = isAerialEnquiry(form.interest);

  const update =
    (field: keyof typeof form) =>
    (
      e: React.ChangeEvent<
        HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement
      >,
    ) => {
      setForm((prev) => ({ ...prev, [field]: e.target.value }));
    };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (form.website) return;
    const interest = enquiryInterests.find(
      (item) => item.value === form.interest,
    );
    const message = [
      "Hi Outskyz! I would like to plan an experience.",
      `Name: ${form.name.trim()}`,
      `Email: ${form.email.trim()}`,
      `Interest: ${interest?.label ?? "General enquiry"}`,
      form.interest.startsWith("package:") &&
        `Package: ${siteConfig.url}/packages/${form.interest.slice(8)}`,
      form.eventDate &&
        `${aerial ? "Event date" : "Preferred travel date"}: ${form.eventDate}`,
      form.location &&
        `${aerial ? "Venue / city" : "Destination"}: ${form.location.trim()}`,
      aerial
        ? form.occasion && `Occasion: ${form.occasion.trim()}`
        : form.travellers && `Travellers: ${form.travellers}`,
      form.message.trim(),
      "Please confirm availability, the final quote and payment arrangements.",
    ]
      .filter(Boolean)
      .join("\n");
    window.open(whatsappDraftUrl(message), "_blank", "noopener,noreferrer");
    setFeedback(
      "Review and send your draft in WhatsApp. Nothing is submitted or booked until you send it and our team confirms. If no tab opened, allow pop-ups and try again.",
    );
  };

  return (
    <>
      <PageHero
        heading="LET'S PLAN YOUR EXPERIENCE"
        subtitle="Plan a journey, adventure or aerial show with our team on WhatsApp."
        image={images.travel}
      />

      <Section background="default" spacing="small">
        <Container>
          <Breadcrumb
            items={[{ label: "Home", href: "/" }, { label: "Contact" }]}
          />
        </Container>
      </Section>

      {/* Contact Cards */}
      <Section background="default" spacing="large">
        <SectionHeading eyebrow="Contact" title="Get In Touch" align="center" />

        <motion.div
          className="mt-16 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
          variants={staggerContainer}
          {...fadeUpViewport}
        >
          <motion.div
            variants={fadeUp}
            className="border-gold/20 bg-coal/50 flex flex-col items-center rounded-md border p-8 text-center"
          >
            <Mail className="text-gold h-8 w-8" aria-hidden="true" />
            <h3 className="font-display text-ivory mt-4 text-lg">Email</h3>
            <a
              href={`mailto:${siteConfig.contact.email}`}
              className="text-muted hover:text-gold focus-visible:outline-gold mt-2 inline-flex min-h-11 items-center text-sm break-all transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {siteConfig.contact.email}
            </a>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="border-gold/20 bg-coal/50 flex flex-col items-center rounded-md border p-8 text-center"
          >
            <Phone className="text-gold h-8 w-8" aria-hidden="true" />
            <h3 className="font-display text-ivory mt-4 text-lg">
              Call or WhatsApp
            </h3>
            <a
              href={`tel:${siteConfig.contact.phone}`}
              className="text-muted hover:text-gold focus-visible:outline-gold mt-2 inline-flex min-h-11 items-center text-sm transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {siteConfig.contact.phoneDisplay}
            </a>
            <a
              href={siteConfig.contact.whatsappUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="border-gold/30 text-gold hover:bg-gold/10 focus-visible:outline-gold mt-3 inline-flex min-h-11 items-center justify-center gap-2 rounded-sm border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              <WhatsAppIcon className="h-4 w-4 shrink-0" />
              Chat about packages
              <span className="sr-only"> on WhatsApp (opens in a new tab)</span>
            </a>
          </motion.div>

          <motion.div
            variants={fadeUp}
            className="border-gold/20 bg-coal/50 flex flex-col items-center rounded-md border p-8 text-center"
          >
            <MapPin className="text-gold h-8 w-8" aria-hidden="true" />
            <h3 className="font-display text-ivory mt-4 text-lg">Location</h3>
            <p className="text-muted mt-2 text-sm">
              {siteConfig.contact.address}
            </p>
          </motion.div>
        </motion.div>
      </Section>

      {/* Contact Form */}
      <Section background="dark" spacing="large" animate="none">
        <div className="grid grid-cols-1 gap-12 lg:grid-cols-2">
          <div>
            <h2 className="font-display text-ivory text-2xl">
              Prepare Your Enquiry
            </h2>
            <p className="text-muted mt-4">
              Fill in your details to prepare a WhatsApp draft. You review and
              send it there. No payment is collected on this website.
            </p>
          </div>

          <form className="space-y-6" onSubmit={handleSubmit}>
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-name"
                  className="text-gold mb-2 block text-xs tracking-widest uppercase"
                >
                  Name
                </label>
                <input
                  id="contact-name"
                  name="name"
                  autoComplete="name"
                  maxLength={120}
                  type="text"
                  required
                  value={form.name}
                  onChange={update("name")}
                  className="border-gold/30 bg-void/50 text-ivory focus:border-gold w-full rounded-sm border px-4 py-3 text-sm transition-colors outline-none"
                  placeholder="Your name"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-email"
                  className="text-gold mb-2 block text-xs tracking-widest uppercase"
                >
                  Email
                </label>
                <input
                  id="contact-email"
                  name="email"
                  autoComplete="email"
                  maxLength={254}
                  type="email"
                  required
                  value={form.email}
                  onChange={update("email")}
                  className="border-gold/30 bg-void/50 text-ivory focus:border-gold w-full rounded-sm border px-4 py-3 text-sm transition-colors outline-none"
                  placeholder="you@example.com"
                />
              </div>
            </div>

            <div>
              <label
                htmlFor="contact-interest"
                className="text-gold mb-2 block text-xs tracking-widest uppercase"
              >
                What are you planning?
              </label>
              <select
                id="contact-interest"
                name="interest"
                value={form.interest}
                onChange={update("interest")}
                className="border-gold/30 bg-void/50 text-ivory focus:border-gold w-full rounded-sm border px-4 py-3 text-sm transition-colors outline-none"
              >
                <option value="">Choose an experience</option>
                {enquiryInterests.map((item) => (
                  <option key={item.value} value={item.value}>
                    {item.label}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label
                htmlFor="contact-message"
                className="text-gold mb-2 block text-xs tracking-widest uppercase"
              >
                Message
              </label>
              <textarea
                id="contact-message"
                name="message"
                required
                maxLength={5000}
                rows={6}
                value={form.message}
                onChange={update("message")}
                className="border-gold/30 bg-void/50 text-ivory focus:border-gold w-full rounded-sm border px-4 py-3 text-sm transition-colors outline-none"
                placeholder={
                  aerial
                    ? "Tell us about your event, audience and show idea..."
                    : "Tell us about your travel plans and any requirements..."
                }
              />
            </div>

            <div className="grid gap-6 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="contact-date"
                  className="text-gold mb-2 block text-xs tracking-widest uppercase"
                >
                  {aerial
                    ? "Event date (optional)"
                    : "Preferred travel date (optional)"}
                </label>
                <input
                  id="contact-date"
                  name="eventDate"
                  type="date"
                  value={form.eventDate}
                  onChange={update("eventDate")}
                  className="border-gold/30 bg-void/50 text-ivory w-full rounded-sm border px-4 py-3 text-sm"
                />
              </div>
              <div>
                <label
                  htmlFor="contact-location"
                  className="text-gold mb-2 block text-xs tracking-widest uppercase"
                >
                  {aerial
                    ? "Venue / city (optional)"
                    : "Destination (optional)"}
                </label>
                <input
                  id="contact-location"
                  name="location"
                  maxLength={200}
                  value={form.location}
                  onChange={update("location")}
                  placeholder={
                    aerial ? "City or venue" : "Where would you like to go?"
                  }
                  className="border-gold/30 bg-void/50 text-ivory w-full rounded-sm border px-4 py-3 text-sm"
                />
              </div>
            </div>
            <div>
              <label
                htmlFor="contact-party"
                className="text-gold mb-2 block text-xs tracking-widest uppercase"
              >
                {aerial
                  ? "Occasion (optional)"
                  : "Number of travellers (optional)"}
              </label>
              <input
                key={aerial ? "occasion" : "travellers"}
                id="contact-party"
                type={aerial ? "text" : "number"}
                min={aerial ? undefined : 1}
                max={aerial ? undefined : 999}
                maxLength={120}
                value={aerial ? form.occasion : form.travellers}
                onChange={update(aerial ? "occasion" : "travellers")}
                className="border-gold/30 bg-void/50 text-ivory w-full rounded-sm border px-4 py-3 text-sm"
              />
              {aerial && (
                <p className="text-ivory/80 mt-3 text-sm leading-relaxed">
                  Aerial shows depend on venue feasibility, permissions, weather
                  and an operational assessment. Share your date early so our
                  team can confirm planning lead times before you commit.
                </p>
              )}
            </div>
            <div hidden aria-hidden="true">
              <label htmlFor="contact-website">Leave this blank</label>
              <input
                id="contact-website"
                tabIndex={-1}
                autoComplete="off"
                value={form.website}
                onChange={update("website")}
              />
            </div>
            <p role="status" aria-live="polite" className="text-gold text-sm">
              {feedback}
            </p>
            <button
              type="submit"
              className="bg-gold hover:bg-gold-bright inline-flex w-full items-center justify-center gap-2 rounded-sm px-8 py-3.5 text-sm font-semibold tracking-widest text-black uppercase transition-all duration-300 hover:shadow-[0_0_25px_rgba(212,175,55,0.35)] sm:w-auto"
            >
              Continue on WhatsApp
            </button>
          </form>
        </div>
      </Section>
    </>
  );
}
