import { siteConfig } from "@/config/site";

export interface BookingEnquiry {
  name: string;
  path?: string;
  destination?: string;
  duration?: string;
  price?: string;
}

export function whatsappDraftUrl(message: string) {
  return `https://wa.me/${siteConfig.contact.phone.replace(/\D/g, "")}?text=${encodeURIComponent(message)}`;
}

export function aerialWhatsAppUrl(name: string, path: string) {
  return whatsappDraftUrl(
    `Hi Outskyz! I would like to plan a ${name}.\nService: ${new URL(path, siteConfig.url).href}\nEvent date:\nVenue and city:\nOccasion:\nPlease confirm feasibility, permissions, planning lead time and a quote.`,
  );
}

/** Opens a draft message; the visitor reviews and sends it in WhatsApp. */
export function bookingWhatsAppUrl(enquiry: BookingEnquiry): string {
  const message = [
    `Hi Outskyz! I would like to enquire about ${enquiry.name}.`,
    enquiry.destination && `Destination: ${enquiry.destination}`,
    enquiry.duration && `Duration: ${enquiry.duration}`,
    enquiry.price &&
      `Indicative starting estimate: ${enquiry.price} (please reconfirm)`,
    enquiry.path &&
      `Package details: ${new URL(enquiry.path, siteConfig.url).href}`,
    "",
    "Preferred travel dates:",
    "Number of travellers:",
    "",
    "Please help me confirm availability, finalize my package and arrange payment.",
  ]
    .filter((line) => typeof line === "string")
    .join("\n");

  return whatsappDraftUrl(message);
}
