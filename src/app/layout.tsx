import type { Metadata, Viewport } from "next";
import { fontDisplay, fontBody, fontAccent } from "@/config/fonts";
import { siteConfig } from "@/config/site";
import { resources } from "@/config/resources";
import { Header } from "@/components/layout/Header";
import { Footer } from "@/components/layout/Footer";
import { PageTransition } from "@/components/layout/PageTransition";
import { RevealProvider } from "@/components/ui/Reveal";
import { WhatsAppButton } from "@/components/ui/WhatsAppButton";
import { AerialCursor } from "@/components/ui/AerialCursor";
import { AuthProvider } from "@/contexts/AuthContext";
import "@/styles/globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(siteConfig.url),
  title: {
    default: siteConfig.name,
    template: `%s | ${siteConfig.name}`,
  },
  description: siteConfig.description,
  keywords: [
    "adventure travel",
    "premium expeditions",
    "luxury travel",
    "Outskyz",
    "bespoke journeys",
  ],
  authors: [{ name: siteConfig.name }],
  creator: siteConfig.name,
  openGraph: {
    type: "website",
    locale: siteConfig.locale,
    url: siteConfig.url,
    siteName: siteConfig.name,
    title: siteConfig.name,
    description: siteConfig.description,
  },
  twitter: {
    card: "summary_large_image",
    images: ["/opengraph-image.png"],
    title: siteConfig.name,
    description: siteConfig.description,
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
    },
  },
  icons: {
    icon: resources.logo,
    apple: resources.logo,
  },
};

export const viewport: Viewport = {
  themeColor: siteConfig.brand.colors.background,
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={`${fontDisplay.variable} ${fontBody.variable} ${fontAccent.variable} h-full antialiased`}
    >
      <body className="bg-background text-foreground flex min-h-full flex-col">
        <a
          href="#main-content"
          className="focus:bg-gold sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-[100] focus:rounded-sm focus:px-6 focus:py-3 focus:text-black"
        >
          Skip to main content
        </a>
        <AerialCursor />
        {/* Arms scroll-reveal motion after hydration. Renders nothing: without
            it the `.reveal` elements simply stay visible, which is the state
            we want for no-JS and reduced-motion visitors. */}
        <RevealProvider />
        <div className="travel-scroll-progress" aria-hidden="true" />
        <AuthProvider>
          <Header />
          <PageTransition>{children}</PageTransition>
          <Footer />
          <WhatsAppButton />
        </AuthProvider>
      </body>
    </html>
  );
}
