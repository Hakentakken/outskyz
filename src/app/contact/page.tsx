import { pageMetadata } from "@/lib/metadata";
import ContactForm from "./ContactForm";
import { enquiryInterests } from "@/config/enquiries";
export const metadata = pageMetadata(
  "Contact",
  "Plan an adventure or request a quote for a drone show or flying LED display.",
  "/contact",
);
export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ interest?: string | string[] }>;
}) {
  const { interest } = await searchParams;
  const selected =
    enquiryInterests.find((item) => item.value === interest)?.value ?? "";
  return <ContactForm key={selected} initialInterest={selected} />;
}
