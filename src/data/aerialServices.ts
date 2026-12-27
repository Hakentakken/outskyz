export interface AerialService {
  slug: string;
  title: string;
  eyebrow: string;
  summary: string;
  description: string;
  video: string;
  poster: string;
  videoOrientation: "landscape" | "portrait";
  videoWidth: number;
  videoHeight: number;
  focusAreas: readonly string[];
}

export const aerialServices = [
  {
    slug: "drone-show",
    title: "Drone Show",
    eyebrow: "Synchronized aerial choreography",
    summary:
      "Turn the night sky into a living canvas with coordinated lights, custom formations and visual stories shaped around your event.",
    description:
      "A fleet of illuminated drones moves as one to create custom 2D and 3D formations, symbols and brand moments. From a personal celebration to a public launch, each show gives the night a story of its own.",
    video:
      "/resources/arial%20videos/WhatsApp%20Video%202026-12-27%20at%204.32.40%20PM.mp4",
    poster: "/resources/aerial/drone-show-poster.jpg",
    videoOrientation: "landscape",
    videoWidth: 1280,
    videoHeight: 720,
    focusAreas: [
      "Custom 2D and 3D formations",
      "Logos, symbols and visual storytelling",
      "Weddings and celebrations",
      "Corporate launches, festivals and public events",
    ],
  },
  {
    slug: "flying-led-display",
    title: "Flying LED Display",
    eyebrow: "A message made visible",
    summary:
      "Put your message above the crowd. A flying LED screen turns greetings, brand creative and event announcements into a moment in the sky.",
    description:
      "A drone-carried LED screen brings words and visual messages into the open sky. Use it to welcome guests, share a celebration, introduce a product or carry a campaign where everyone can look up and see it.",
    video:
      "/resources/arial%20videos/WhatsApp%20Video%202026-12-27%20at%204.32.44%20PM.mp4",
    poster: "/resources/aerial/flying-led-display-poster.jpg",
    videoOrientation: "portrait",
    videoWidth: 720,
    videoHeight: 1280,
    focusAreas: [
      "Wedding greetings and personalized messages",
      "Welcome messages for live events",
      "Corporate and festival branding",
      "Promotional campaigns and advertising",
    ],
  },
] as const satisfies readonly AerialService[];

export function getAerialService(slug: string) {
  return aerialServices.find((service) => service.slug === slug);
}
