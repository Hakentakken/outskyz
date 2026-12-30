import Link from "next/link";
import { ArrowDown, ArrowLeft, ArrowUpRight } from "lucide-react";
import { AmbientVideo } from "@/components/ui/AmbientVideo";
import { Container } from "@/components/ui/Container";
import { Reveal } from "@/components/ui/Reveal";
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
    <div className="relative bg-[#020712] text-[#f4f9ff]">
      {/* Full-viewport bold hero */}
      <section className="relative flex min-h-[100svh] items-end overflow-hidden bg-[#020712] pt-24">
        <AmbientVideo
          src={service.video}
          poster={service.poster}
          minWidth={768}
          className="opacity-65"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#020712]/95 via-[#020712]/60 to-[#020712]/20"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#020712] via-[#020712]/20 to-[#020712]/45"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-48 top-1/4 h-[38rem] w-[38rem] rounded-full bg-[#7ce2ff]/8 blur-[120px]"
        />

        <Container className="relative z-10 w-full pb-12 pt-16 sm:pb-16 lg:pb-20">
          <Link
            href="/services"
            className="mb-10 inline-flex min-h-11 items-center gap-2.5 text-xs font-semibold uppercase tracking-[0.2em] text-white/70 transition-colors hover:text-[#7ce2ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7ce2ff] sm:mb-14"
          >
            <ArrowLeft className="h-4 w-4" aria-hidden="true" />
            All aerial services
          </Link>

          <div className="max-w-6xl">
            <p className="enter-fade mb-6 flex items-center gap-3.5 text-xs font-semibold uppercase tracking-[0.32em] text-[#7ce2ff]">
              <span aria-hidden="true" className="h-px w-10 bg-[#7ce2ff]" />
              {service.eyebrow}
            </p>

            <h1 className="enter-rise font-display text-[clamp(3.6rem,11vw,9.2rem)] font-medium leading-[0.94] tracking-[-0.03em] text-[#f4f9ff]">
              {service.title}
            </h1>

            <p className="enter-rise mt-8 max-w-2xl text-lg leading-relaxed text-white/80 sm:text-xl lg:text-2xl lg:leading-9">
              {service.summary}
            </p>

            <div className="enter-rise mt-10 flex flex-wrap items-center gap-4">
              <Link
                href={`/contact?interest=${service.slug}`}
                className="inline-flex min-h-14 items-center justify-center gap-3 bg-[#f4f9ff] px-8 text-xs font-bold uppercase tracking-[0.2em] text-[#020813] transition-colors duration-300 hover:bg-[#7ce2ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7ce2ff]"
              >
                Plan your show
                <ArrowUpRight className="h-4.5 w-4.5" aria-hidden="true" />
              </Link>
              <a
                href="#showcase"
                className="inline-flex min-h-14 items-center justify-center gap-3 border border-white/25 bg-[#040d1e]/55 px-7 text-xs font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-md transition-colors duration-300 hover:border-[#7ce2ff] hover:text-[#7ce2ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7ce2ff]"
              >
                Watch full show
                <ArrowDown className="h-4 w-4 service-scroll-cue" aria-hidden="true" />
              </a>
            </div>
          </div>

          <div className="mt-14 flex items-center justify-between border-t border-white/15 pt-6 text-[0.65rem] font-semibold uppercase tracking-[0.28em] text-white/50 sm:mt-20">
            <span>Outskyz Aerial Experiences · India</span>
            <span className="hidden text-[#e8c97a]/80 sm:inline">
              Scroll to full-screen film
            </span>
          </div>
        </Container>
      </section>

      {/* Edge-to-edge full-screen video showcase */}
      <section
        id="showcase"
        className="relative scroll-mt-0 border-t border-white/10 bg-[#020712]"
      >
        <div className="border-b border-white/10 py-10 sm:py-14">
          <Container className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
            <div>
              <p className="mb-3 flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#7ce2ff]">
                <span aria-hidden="true" className="h-px w-8 bg-[#7ce2ff]" />
                Full-screen showcase
              </p>
              <h2 className="font-display text-[clamp(2.4rem,5.5vw,4.5rem)] leading-[1.02] tracking-[-0.02em] text-[#f4f9ff]">
                Watch it dominate the sky.
              </h2>
            </div>
            <p className="max-w-md text-sm leading-6 text-white/60 sm:text-base md:text-right">
              Built to fill your screen edge to edge. Tap play to experience it
              at full scale.
            </p>
          </Container>
        </div>

        {/* Full-bleed 100vw cinema stage — zero side margins */}
        <ServiceVideoPlayer service={service} />
      </section>

      {/* Big bold editorial narrative + 2x2 architectural feature grid */}
      <section className="relative border-t border-white/10 bg-[#030b1a] py-20 sm:py-28 lg:py-36">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-[#7ce2ff]/30 to-transparent"
        />

        <Container>
          <Reveal>
            <div className="grid gap-12 lg:grid-cols-12 lg:gap-14">
              <div className="lg:col-span-4">
                <p className="flex items-center gap-3 text-xs font-semibold uppercase tracking-[0.3em] text-[#7ce2ff]">
                  <span aria-hidden="true" className="h-px w-8 bg-[#7ce2ff]" />
                  The experience
                </p>
                <p className="mt-5 max-w-xs text-base leading-7 text-white/55">
                  Designed for scale, precision, and the moment every phone in
                  the crowd turns skyward.
                </p>
              </div>

              <div className="lg:col-span-8">
                <h2 className="font-display text-[clamp(2.4rem,5.8vw,5rem)] leading-[1.03] tracking-[-0.025em] text-[#f4f9ff]">
                  A sky-sized story, built for your moment.
                </h2>
                <p className="mt-8 max-w-3xl text-lg leading-8 text-white/75 sm:text-xl sm:leading-9">
                  {service.description}
                </p>
              </div>
            </div>
          </Reveal>

          <div className="mt-16 border-t border-white/10 pt-14 sm:mt-24 sm:pt-16">
            <p className="mb-8 text-xs font-semibold uppercase tracking-[0.3em] text-[#e8c97a]">
              Made for
            </p>
            <ul className="grid gap-5 md:grid-cols-2 lg:gap-6">
              {service.focusAreas.map((focus, index) => (
                <Reveal key={focus} delay={index * 0.06}>
                  <li className="group flex h-full min-h-40 flex-col justify-between border border-white/12 bg-[#061226]/70 p-7 transition-all duration-500 hover:-translate-y-1 hover:border-[#7ce2ff]/50 hover:bg-[#091a36]/85 sm:p-9">
                    <span className="font-display text-4xl leading-none tracking-[-0.02em] text-[#7ce2ff]/35 transition-colors duration-500 group-hover:text-[#7ce2ff] sm:text-5xl">
                      0{index + 1}
                    </span>
                    <span className="mt-8 text-xl font-medium leading-snug text-[#f4f9ff] sm:text-2xl">
                      {focus}
                    </span>
                  </li>
                </Reveal>
              ))}
            </ul>
          </div>
        </Container>
      </section>

      {/* Bold high-contrast closing CTA */}
      <section className="relative overflow-hidden border-t border-white/10 bg-[#020712] py-20 sm:py-28">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[32rem] w-[60rem] -translate-x-1/2 -translate-y-1/2 rounded-full bg-[#7ce2ff]/6 blur-[120px]"
        />
        <Container className="relative flex flex-col gap-10 lg:flex-row lg:items-end lg:justify-between">
          <div>
            <p className="mb-4 text-xs font-semibold uppercase tracking-[0.3em] text-[#7ce2ff]">
              Start with your idea
            </p>
            <h2 className="max-w-3xl font-display text-[clamp(2.5rem,5.8vw,4.8rem)] leading-[1.02] tracking-[-0.02em] text-[#f4f9ff]">
              Let&apos;s put something unforgettable in the sky.
            </h2>
          </div>
          <Link
            href={`/contact?interest=${service.slug}`}
            className="inline-flex min-h-14 shrink-0 items-center justify-center gap-3 self-start bg-[#f4f9ff] px-8 text-xs font-bold uppercase tracking-[0.2em] text-[#020813] transition-colors duration-300 hover:bg-[#7ce2ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7ce2ff] lg:self-auto"
          >
            Talk to our team
            <ArrowUpRight className="h-4.5 w-4.5" aria-hidden="true" />
          </Link>
        </Container>
      </section>

      {/* Full-bleed related service portal */}
      {relatedService ? (
        <section className="border-t border-white/10">
          <Link
            href={`/services/${relatedService.slug}`}
            className="group relative flex min-h-[260px] w-full items-center overflow-hidden bg-[#020712] sm:min-h-[340px]"
          >
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-cover bg-center opacity-35 transition-all duration-700 group-hover:scale-105 group-hover:opacity-55"
              style={{ backgroundImage: `url(${relatedService.poster})` }}
            />
            <div
              aria-hidden="true"
              className="absolute inset-0 bg-gradient-to-r from-[#020712]/95 via-[#020712]/70 to-[#020712]/40"
            />
            <Container className="relative z-10 flex w-full flex-col gap-6 py-12 sm:flex-row sm:items-center sm:justify-between">
              <div>
                <p className="text-xs font-semibold uppercase tracking-[0.3em] text-[#7ce2ff]">
                  Also explore
                </p>
                <p className="mt-3 font-display text-[clamp(2.4rem,6vw,5rem)] leading-[1] tracking-[-0.02em] text-[#f4f9ff] transition-transform duration-500 group-hover:translate-x-2">
                  {relatedService.title}
                </p>
                <p className="mt-3 max-w-lg text-sm text-white/65 sm:text-base">
                  {relatedService.eyebrow}
                </p>
              </div>
              <span className="inline-flex h-16 w-16 shrink-0 items-center justify-center rounded-full border border-white/30 bg-[#040e1f]/60 text-white backdrop-blur-md transition-all duration-300 group-hover:border-[#7ce2ff] group-hover:bg-[#7ce2ff] group-hover:text-[#020813] sm:h-20 sm:w-20">
                <ArrowUpRight className="h-7 w-7" aria-hidden="true" />
              </span>
            </Container>
          </Link>
        </section>
      ) : null}
    </div>
  );
}
