import { WhatsAppIcon } from "@/components/ui/SocialIcon";
import { bookingWhatsAppUrl, type BookingEnquiry } from "@/lib/whatsapp";
import { cn } from "@/utils/cn";

export function WhatsAppEnquiryButton({
  className,
  ...enquiry
}: BookingEnquiry & { className?: string }) {
  return (
    <a
      href={bookingWhatsAppUrl(enquiry)}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Enquire about ${enquiry.name} on WhatsApp (opens in a new tab)`}
      className={cn(
        "bg-gold hover:bg-gold-bright focus-visible:outline-gold inline-flex min-h-12 items-center justify-center gap-2 rounded-sm px-5 py-3 text-sm font-semibold text-black transition-colors focus-visible:outline-2 focus-visible:outline-offset-4",
        className,
      )}
    >
      <WhatsAppIcon className="h-5 w-5 shrink-0" />
      Enquire on WhatsApp
    </a>
  );
}
