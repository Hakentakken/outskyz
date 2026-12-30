import { packages } from "@/data/packages";

export const enquiryInterests = [
  { value: "travel", label: "International travel" },
  { value: "skydiving", label: "Skydiving" },
  { value: "jet-skiing", label: "Jet Skiing" },
  { value: "hot-air-balloon", label: "Hot Air Balloon" },
  { value: "helicopter", label: "Helicopter Ride" },
  { value: "drone-show", label: "Drone Show" },
  { value: "flying-led-display", label: "Flying LED Display" },
  ...packages.map((pkg) => ({ value: `package:${pkg.slug}`, label: pkg.name })),
  { value: "other", label: "Other" },
];

export function isAerialEnquiry(interest: string) {
  return interest === "drone-show" || interest === "flying-led-display";
}
