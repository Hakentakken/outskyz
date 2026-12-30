import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { Container } from "@/components/ui/Container";
import { aerialServices } from "@/data/aerialServices";

export function AerialServicesSection() {
  return (
    <section className="relative isolate min-h-[calc(100svh-5rem)] overflow-hidden bg-[#040b16] pt-32 pb-20 text-[#effaff] sm:pt-40">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 -z-10 bg-[radial-gradient(ellipse_at_70%_0%,rgba(86,211,255,0.12),transparent_55%)]"
      />

      <Container>
        <div className="max-w-4xl border-b border-white/10 pb-10 sm:pb-14">
          <p className="mb-6 flex items-center gap-3 text-[0.68rem] font-semibold tracking-[0.32em] text-[#8be9ff] uppercase">
            <span aria-hidden="true" className="h-px w-9 bg-[#8be9ff]/70" />
            Outskyz aerial experiences
          </p>
          <h1 className="font-display text-5xl leading-[1.05] text-[#effaff] sm:text-6xl lg:text-7xl">
            Choose your
            <br className="hidden sm:block" /> sky show.
          </h1>
          <p className="mt-6 max-w-xl text-base leading-7 text-white/65 sm:text-lg">
            Explore the two ways Outskyz brings your story into the night sky.
          </p>
        </div>

        <nav aria-label="Aerial services" className="mt-2">
          <ul>
            {aerialServices.map((service, index) => (
              <li key={service.slug} className="border-b border-white/10">
                <Link
                  href={`/services/${service.slug}`}
                  className="group focus-visible:outline-gold grid min-h-40 grid-cols-[2.5rem_1fr_2.5rem] items-center gap-4 py-8 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-[-2px] sm:min-h-48 sm:grid-cols-[4rem_1fr_3rem] sm:gap-7 sm:py-10"
                >
                  <span className="self-start pt-2 text-xs tracking-[0.18em] text-[#8be9ff]/65 sm:text-sm">
                    0{index + 1}
                  </span>
                  <span>
                    <span className="mb-2 block text-[0.62rem] font-semibold tracking-[0.28em] text-[#8be9ff]/75 uppercase sm:text-[0.68rem]">
                      {service.eyebrow}
                    </span>
                    <span className="font-display block text-3xl leading-tight text-[#effaff] transition-colors group-hover:text-[#8be9ff] sm:text-4xl lg:text-5xl">
                      {service.title}
                    </span>
                    <span className="mt-3 block max-w-2xl text-sm leading-6 text-white/55 sm:text-base">
                      {service.summary}
                    </span>
                  </span>
                  <span className="flex h-10 w-10 items-center justify-center justify-self-end border border-[#8be9ff]/35 text-[#8be9ff] transition-all duration-300 group-hover:translate-x-1 group-hover:border-[#8be9ff] group-hover:bg-[#8be9ff] group-hover:text-[#03101b] sm:h-12 sm:w-12">
                    <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </nav>
        <div className="mt-12 flex flex-wrap items-center justify-between gap-6 rounded-md border border-white/15 p-6 sm:p-8">
          <div>
            <h2 className="font-display text-2xl">Planning an event?</h2>
            <p className="mt-2 text-sm text-white/65">
              Share your date, venue and preferred show. We will help you plan
              the details.
            </p>
          </div>
          <Link
            href="/contact?interest=drone-show"
            className="bg-gold focus-visible:outline-gold inline-flex min-h-12 items-center rounded-sm px-6 py-3 font-semibold text-black focus-visible:outline-2 focus-visible:outline-offset-4"
          >
            Request a quote
          </Link>
        </div>
      </Container>
    </section>
  );
}
