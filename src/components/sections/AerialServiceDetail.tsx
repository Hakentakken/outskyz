import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowUpRight } from "lucide-react";
import { AmbientVideo } from "@/components/ui/AmbientVideo";
import { Container } from "@/components/ui/Container";
import { ServiceVideoPlayer } from "@/components/sections/ServiceVideoPlayer";
import { aerialServices, type AerialService } from "@/data/aerialServices";

interface AerialServiceDetailProps {
  service: AerialService;
}

export function AerialServiceDetail({ service }: AerialServiceDetailProps) {
  const relatedService = aerialServices.find(
    (candidate) => candidate.slug !== service.slug,
  );

  return (
    <main className="relative bg-[#040b16] text-[#effaff]">
      {/* Hero section */}
      <section className="relative flex min-h-[600px] items-end overflow-hidden bg-[#040b16] pt-20 sm:min-h-[min(760px,96svh)]">
        <AmbientVideo
          src={service.video}
          poster={service.poster}
          minWidth={768}
          className="opacity-65"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#040b16]/95 via-[#040b16]/65 to-[#040b16]/15"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#040b16] via-[#040b16]/15 to-[#040b16]/35"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-40 top-1/4 h-[34rem] w-[34rem] rounded-full bg-[#56d3ff]/10 blur-3xl"
        />

        <Container className="relative z-10 w-full pb-12 pt-16 sm:pb-16 lg:pb-20">
          <Link
            href="/services"
            className="mb-10 inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/65 transition-colors hover:text-[#8be9ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8be9ff] sm:mb-14"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All aerial services
          </Link>

          <div className="grid gap-10 md:grid-cols-12 md:items-end md:gap-8">
            <div className="max-w-4xl md:col-span-9">
              <p className="mb-5 flex items-center gap-3 text-[0.66rem] font-semibold uppercase tracking-[0.3em] text-[#8be9ff]">
                <span aria-hidden="true" className="h-px w-8 bg-[#8be9ff]/80" />
                {service.eyebrow}
              </p>
              <h1 className="font-display text-5xl leading-[1.03] text-white sm:text-7xl lg:text-8xl">
                {service.title}
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-white/75 sm:text-lg sm:leading-8">
                {service.summary}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href="/contact"
                  className="inline-flex min-h-12 items-center justify-center gap-3 bg-[#8be9ff] px-6 text-xs font-bold uppercase tracking-[0.16em] text-[#03101b] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8be9ff]"
                >
                  Plan your show
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <a
                  href="#showcase"
                  className="inline-flex min-h-12 items-center justify-center gap-2.5 border border-white/20 bg-white/5 px-5 text-xs font-semibold uppercase tracking-[0.16em] text-white/90 backdrop-blur-sm transition-colors hover:border-[#8be9ff]/60 hover:text-[#8be9ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8be9ff]"
                >
                  Watch the show
                  <ArrowDown className="h-4 w-4" aria-hidden="true" />
                </a>
              </div>
            </div>

            <p className="hidden border-l border-[#8be9ff]/50 pl-5 text-[0.62rem] font-semibold uppercase leading-6 tracking-[0.24em] text-white/60 md:col-span-3 md:block">
              Outskyz
              <br />
              Aerial experiences
              <br />
              India
            </p>
          </div>
        </Container>
      </section>

      {/* Full-width adaptive cinema video showcase */}
      <section
        id="showcase"
        className="relative isolate scroll-mt-20 overflow-hidden border-t border-white/10 py-14 sm:py-20 lg:py-24"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 -z-10"
          style={{
            background:
              "radial-gradient(ellipse 75% 55% at 50% 45%, rgba(86, 211, 255, 0.09), rgba(99, 102, 241, 0.06) 45%, transparent 80%)",
          }}
        />

        <Container className="mb-8 sm:mb-10">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-3 flex items-center gap-3 text-[0.64rem] font-semibold uppercase tracking-[0.28em] text-[#8be9ff]">
                <span aria-hidden="true" className="h-px w-6 bg-[#8be9ff]/70" />
                See it in motion
              </p>
              <h2 className="font-display text-3xl leading-tight text-white sm:text-4xl lg:text-5xl">
                Watch the show.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-white/60 sm:text-right sm:text-base">
              Adapts automatically to your screen. Tap{" "}
              <span className="font-medium text-[#8be9ff]">Fill Screen</span> or{" "}
              <span className="font-medium text-[#8be9ff]">Fullscreen</span> for
              an edge-to-edge view.
            </p>
          </div>
        </Container>

        {/* Intentionally breaks out of Container so the video spans wide on laptop and full-bleed on mobile */}
        <ServiceVideoPlayer service={service} />
      </section>

      {/* Experience & Focus Areas */}
      <section className="border-t border-white/10 py-16 sm:py-24">
        <Container>
          <div className="grid gap-10 md:grid-cols-12 md:gap-10">
            <div className="md:col-span-4">
              <p className="flex items-center gap-3 text-[0.64rem] font-semibold uppercase tracking-[0.28em] text-[#8be9ff]">
                <span aria-hidden="true" className="h-px w-6 bg-[#8be9ff]/70" />
                The experience
              </p>
              <p className="mt-4 max-w-xs text-sm leading-6 text-white/50">
                Engineered for maximum sky visibility and synchronized audience
                impact.
              </p>
            </div>
            <div className="md:col-span-8">
              <h2 className="max-w-3xl font-display text-3xl leading-tight text-white sm:text-4xl lg:text-5xl">
                A sky-sized story, shaped around your moment.
              </h2>
              <p className="mt-6 max-w-3xl text-base leading-8 text-white/70">
                {service.description}
              </p>

              <h3 className="mt-12 text-[0.64rem] font-semibold uppercase tracking-[0.28em] text-[#8be9ff]">
                Made for
              </h3>
              <ul className="mt-5 grid gap-4 sm:grid-cols-2">
                {service.focusAreas.map((focus, index) => (
                  <li
                    key={focus}
                    className="group relative flex min-h-24 flex-col justify-between overflow-hidden rounded-xl border border-[#8be9ff]/15 bg-[#071426]/65 p-5 backdrop-blur-sm transition-all duration-300 hover:border-[#8be9ff]/45 hover:bg-[#091c34]/80"
                  >
                    <span className="text-[0.64rem] font-semibold tracking-[0.2em] text-[#8be9ff]/75 transition-colors group-hover:text-[#8be9ff]">
                      0{index + 1}
                    </span>
                    <span className="mt-3 text-sm leading-6 text-white/85 sm:text-base">
                      {focus}
                    </span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

      {/* Final CTA */}
      <section className="border-t border-[#8be9ff]/20 py-12 sm:py-16">
        <Container className="flex flex-col gap-8 md:flex-row md:items-center md:justify-between">
          <div>
            <p className="text-[0.64rem] font-semibold uppercase tracking-[0.28em] text-[#8be9ff]">
              Start with your idea
            </p>
            <h2 className="mt-3 max-w-2xl font-display text-3xl leading-tight text-white sm:text-4xl">
              Let&apos;s put something unforgettable in the sky.
            </h2>
          </div>
          <Link
            href="/contact"
            className="inline-flex min-h-12 items-center justify-center gap-3 self-start border border-[#8be9ff]/60 bg-[#8be9ff]/5 px-6 text-xs font-bold uppercase tracking-[0.16em] text-[#b9f3ff] transition-colors hover:bg-[#8be9ff] hover:text-[#03101b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8be9ff] md:self-auto"
          >
            Talk to our team
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Container>
      </section>

      {/* Related service showcase link */}
      {relatedService ? (
        <Container className="pb-14 sm:pb-20">
          <Link
            href={`/services/${relatedService.slug}`}
            className="group relative flex flex-col gap-6 overflow-hidden rounded-2xl border border-white/10 bg-[#061224]/80 p-5 transition-all duration-500 hover:border-[#8be9ff]/40 sm:flex-row sm:items-center sm:justify-between sm:p-7"
          >
            <div className="flex items-center gap-5 sm:gap-7">
              <div className="relative h-20 w-32 shrink-0 overflow-hidden rounded-lg border border-white/10 bg-[#020815] sm:h-24 sm:w-40">
                <div
                  aria-hidden="true"
                  className="h-full w-full bg-cover bg-center transition-transform duration-700 group-hover:scale-110"
                  style={{ backgroundImage: `url(${relatedService.poster})` }}
                />
                <div
                  aria-hidden="true"
                  className="absolute inset-0 bg-gradient-to-t from-[#020815]/60 to-transparent"
                />
              </div>
              <div>
                <span className="text-[0.62rem] font-semibold uppercase tracking-[0.26em] text-[#8be9ff]/75">
                  Also explore
                </span>
                <span className="mt-1.5 block font-display text-2xl text-white transition-colors group-hover:text-[#8be9ff] sm:text-3xl">
                  {relatedService.title}
                </span>
                <span className="mt-1 hidden max-w-md text-xs leading-5 text-white/55 sm:block">
                  {relatedService.eyebrow}
                </span>
              </div>
            </div>

            <span className="inline-flex h-12 w-12 shrink-0 items-center justify-center self-end rounded-full border border-[#8be9ff]/35 text-[#8be9ff] transition-all duration-300 group-hover:border-[#8be9ff] group-hover:bg-[#8be9ff] group-hover:text-[#03101b] sm:self-center">
              <ArrowUpRight className="h-5 w-5" aria-hidden="true" />
            </span>
          </Link>
        </Container>
      ) : null}
    </main>
  );
}
