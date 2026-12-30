import { Card } from "@/components/ui/Card";
import { Badge } from "@/components/ui/Badge";
import { WhatsAppEnquiryButton } from "./WhatsAppEnquiryButton";
import { Check } from "lucide-react";
import { cn } from "@/utils/cn";

interface PackageCardProps {
  name: string;
  slug?: string;
  description?: string;
  price?: string;
  duration?: string;
  features?: string[];
  popular?: boolean;
  className?: string;
}

/**
 * Package card - pricing, features, and CTA.
 * Structure only; no data.
 *
 * The title anchors the card, followed by description, price/duration, and
 * a restrained feature list. A gold "Popular" badge marks featured packages
 * in the top-right corner. The WhatsApp enquiry button stays pinned at the bottom
 * for consistent alignment across the grid.
 */
export function PackageCard({
  name,
  slug,
  description,
  price,
  duration,
  features,
  popular = false,
  className,
}: PackageCardProps) {
  return (
    <Card
      hoverable
      className={cn(
        "border-gold/30 bg-void/60 hover:border-gold/50 relative flex flex-col overflow-hidden rounded-md border p-5 transition-all duration-300 hover:-translate-y-1 hover:shadow-[0_6px_32px_rgba(212,175,55,0.08)] sm:p-6",
        popular && "border-gold/50",
        className,
      )}
    >
      {popular ? (
        <Badge className="absolute top-3 right-3">Popular</Badge>
      ) : null}

      <h3 className="font-display text-ivory text-xl leading-tight sm:text-2xl">
        {name}
      </h3>

      {description ? (
        <p className="text-ivory/65 mt-2.5 text-sm leading-relaxed">
          {description}
        </p>
      ) : null}

      {price ? (
        <div className="mt-5 flex items-baseline gap-2">
          <span className="font-display text-gold text-2xl sm:text-3xl">
            {price}
          </span>
          {duration ? (
            <span className="text-muted text-sm">/ {duration}</span>
          ) : null}
        </div>
      ) : null}

      {features && features.length > 0 ? (
        <ul className="mt-5 flex-1 space-y-3">
          {features.map((feature) => (
            <li
              key={feature}
              className="text-ivory/80 flex items-start gap-3 text-sm"
            >
              <Check
                className="text-gold mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              {feature}
            </li>
          ))}
        </ul>
      ) : null}

      <WhatsAppEnquiryButton
        name={name}
        path={slug ? `/packages/${slug}` : "/packages"}
        price={price}
        duration={duration}
        className="mt-6 w-full"
      />
    </Card>
  );
}
