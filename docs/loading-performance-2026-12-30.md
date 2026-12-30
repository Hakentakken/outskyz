# Full-page loading investigation

The reported problem affects initial visits and page switching on both phones and laptops. Earlier heading-presence tests did not measure the full loading experience.

## Confirmed costs removed

- Desktop Home automatically downloaded about 7.6 MB of documentary video during a 12-second observation. Playback now starts only when the visitor selects Play documentary. The six chapters and playback controls remain available.
- The authentication SDK was downloaded for every anonymous visitor, even without a session. It now initializes for account routes, existing session cookies, or a session detected when the tab regains focus. Server-side access controls are unchanged.
- Prefetched catalogue/contact pages brought in Framer Motion. The remaining animated lists and forms now render directly with their existing CSS hover treatments and filters intact.

In fresh Chrome sessions on the live site, observed desktop transfers fell from 8,290 KiB to 622 KiB; mobile script transfers fell from 303 KiB to 197 KiB. Measurements cover the same 12-second observation period and include normal prefetching. Connection conditions and cache state influence timings.

## Timing evidence and limits

A Lighthouse mobile run before these changes scored 62, with first content at 3.2 seconds, LCP at 7.4 seconds, and blocking time of 270 ms. A run after the payload changes scored 78, with first content at 1.9 seconds, LCP at 5.3 seconds, and blocking time of 80 ms. These are individual simulated runs, not field percentiles or a guarantee that the remaining latency is resolved.

A font-loading experiment produced inconsistent results, including a worse run with a layout shift. The original font-display setting was restored. Network interruptions also affected one audit run; that failed run was not used as a valid performance score.

The subsequent visible-navigation sweep passed on desktop and mobile under 100 ms added latency and 4x CPU throttling. Mobile service transitions measured 208–392 ms in that sweep. Live catalogue pages still fetch current server data; persistent server caching was not introduced.

## Validation

- Production build, TypeScript, lint and 17 isolated unit/database tests passed.
- 25 public routes plus account pages, mobile navigation and back/forward passed in production preview.
- 38 Cloudflare integration checks passed.
- 20 responsive/enquiry checks passed on rerun. The first run encountered a transient DOM count assertion during streamed rendering; no browser error was captured.
- `tools/check-public-loading.cjs` verifies no automatic video/auth SDK download for guests, documentary playback on request, authentication initialization on account navigation, and initialization when an auth cookie marker exists. The cookie-marker check verifies initialization, not successful authenticated access.

Existing repository: `Hakentakken/outskyz`, branch `main`. Changes are pushed before Cloudflare deployment. WhatsApp enquiries and the designated administrator are preserved. Existing open tabs should be reloaded to execute the new JavaScript.
