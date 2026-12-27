import Link from "next/link";
import { ArrowLeft, ArrowUpRight } from "lucide-react";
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
    <main className="bg-[#040b16] text-[#effaff]">
      <section className="relative flex min-h-[620px] items-end overflow-hidden bg-[#040b16] pt-20 sm:min-h-[min(780px,100svh)]">
        <AmbientVideo
          src={service.video}
          poster={service.poster}
          minWidth={768}
          className="opacity-70"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-r from-[#040b16]/95 via-[#040b16]/65 to-[#040b16]/10"
        />
        <div
          aria-hidden="true"
          className="absolute inset-0 bg-gradient-to-t from-[#040b16] via-transparent to-[#040b16]/30"
        />

        <Container className="relative z-10 w-full pb-12 pt-16 sm:pb-16 lg:pb-20">
          <Link
            href="/services"
            className="mb-12 inline-flex min-h-11 items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-white/65 transition-colors hover:text-[#8be9ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8be9ff] sm:mb-16"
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
              <h1 className="font-display text-5xl leading-[1.04] text-white sm:text-7xl lg:text-8xl">
                {service.title}
              </h1>
              <p className="mt-6 max-w-2xl text-base leading-7 text-white/75 sm:text-lg sm:leading-8">
                {service.summary}
              </p>
              <div className="mt-8 flex flex-wrap items-center gap-x-7 gap-y-3">
                <Link
                  href="/contact"
                  className="inline-flex min-h-12 items-center justify-center gap-3 bg-[#8be9ff] px-6 text-xs font-bold uppercase tracking-[0.16em] text-[#03101b] transition-colors hover:bg-white focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8be9ff]"
                >
                  Plan your show
                  <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                </Link>
                <span className="text-xs uppercase tracking-[0.15em] text-white/55">
                  Made for the moment everyone looks up
                </span>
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

      <section className="border-t border-white/10 py-16 sm:py-24">
        <Container>
          <div className="mb-9 flex flex-col gap-5 sm:mb-12 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <p className="mb-3 text-[0.64rem] font-semibold uppercase tracking-[0.28em] text-[#8be9ff]">
                See it in motion
              </p>
              <h2 className="font-display text-3xl leading-tight text-white sm:text-4xl">
                Watch the show.
              </h2>
            </div>
            <p className="max-w-lg text-sm leading-6 text-white/60 sm:text-right sm:text-base">
              Press play to watch the full clip. Use the player controls to pause,
              scrub or go full screen; adjust the view with the zoom controls.
            </p>
          </div>

          <ServiceVideoPlayer service={service} />
        </Container>
      </section>

      <section className="border-t border-white/10 py-16 sm:py-24">
        <Container>
          <div className="grid gap-8 md:grid-cols-12 md:gap-10">
            <div className="md:col-span-4">
              <p className="text-[0.64rem] font-semibold uppercase tracking-[0.28em] text-[#8be9ff]">
                The experience
              </p>
            </div>
            <div className="md:col-span-8">
              <h2 className="max-w-3xl font-display text-3xl leading-tight text-white sm:text-4xl lg:text-5xl">
                A sky-sized story, shaped around your moment.
              </h2>
              <p className="mt-6 max-w-3xl text-base leading-8 text-white/65">
                {service.description}
              </p>

              <h3 className="mt-12 text-[0.64rem] font-semibold uppercase tracking-[0.28em] text-[#8be9ff]">
                Made for
              </h3>
              <ul className="mt-4 grid gap-x-8 md:grid-cols-2">
                {service.focusAreas.map((focus, index) => (
                  <li
                    key={focus}
                    className="flex min-h-16 items-start gap-4 border-t border-[#8be9ff]/15 py-4 text-sm leading-6 text-white/75 sm:text-base"
                  >
                    <span className="shrink-0 pt-0.5 text-[0.62rem] font-semibold tracking-[0.16em] text-[#8be9ff]/75">
                      0{index + 1}
                    </span>
                    <span>{focus}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </Container>
      </section>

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
            className="inline-flex min-h-12 items-center justify-center gap-3 self-start border border-[#8be9ff]/60 px-6 text-xs font-bold uppercase tracking-[0.16em] text-[#b9f3ff] transition-colors hover:bg-[#8be9ff] hover:text-[#03101b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8be9ff] md:self-auto"
          >
            Talk to our team
            <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
          </Link>
        </Container>
      </section>

      {relatedService ? (
        <Container className="pb-10 sm:pb-14">
          <Link
            href={`/services/${relatedService.slug}`}
            className="group flex flex-col gap-3 border-t border-white/10 pt-8 sm:flex-row sm:items-center sm:justify-between"
          >
            <span className="text-[0.62rem] font-semibold uppercase tracking-[0.26em] text-white/45">
              Also explore
            </span>
            <span className="inline-flex items-center gap-3 font-display text-2xl text-white transition-colors group-hover:text-[#8be9ff] sm:text-3xl">
              {relatedService.title}
              <ArrowUpRight
                className="h-5 w-5 text-[#8be9ff] transition-transform group-hover:translate-x-1 group-hover:-translate-y-1"
                aria-hidden="true"
              />
            </span>
          </Link>
        </Container>
      ) : null}
    </main>
  );
}
