# Navigation performance review — 30 December 2026

## Follow-up: visible navigation and scrolling

The initial measurements below checked heading presence, which understated the time until animated content was visible. The follow-up `tools/measure-visible-navigation.cjs` uses actual desktop/mobile menu clicks, waits for heading opacity >= 0.95 and mobile dialog dismissal, and applies 100 ms network latency, 4 Mbps download bandwidth, and 4x CPU throttling. Fresh browser contexts are used per device with a 300 ms menu-reading interval. Results are synthetic samples, not guarantees.

- Main navigation now prefetches while visible. Submenu links prefetch when their menu opens; unopened menus remain intent-only.
- Service hero text and Home CTA content no longer wait for entrance animations.
- Mobile page selection dismisses its overlay immediately.
- A Next.js 16 migration setting was missing: global smooth scrolling was animating route resets. Live frame recording showed Home remain at scrollY 1600 after the route changed, then spend about 1.2 seconds scrolling to zero. Adding `data-scroll-behavior="smooth"` to the root HTML lets Next suppress smooth scrolling for route changes while keeping in-page anchor scrolling.
- The scroll regression test (`tools/check-route-scroll.cjs`) confirms the route and scroll position change together from service/1600 to Home/0 in production preview.

Before/after live samples for the prefetch/menu/hero changes: desktop Drone Show 1455 -> 593 ms, Flying LED Display 1005 -> 568 ms; mobile Drone Show 824 -> 305 ms, Flying LED Display 729 -> 337 ms. Network variance remains, especially for uncached dynamic catalogue pages. One menu-open attempt timed out in the automated sweep; the repeated sweep passed. The scroll fix is validated separately rather than attributing these measurements to it.

Build/type checking, lint, all 25 route checks, back/forward and mobile navigation, and 38 Cloudflare integration checks passed for the navigation changes. The additional scroll setting passed a rebuilt production preview and its focused regression test. Commits are pushed to the existing `Hakentakken/outskyz` repository on `main` before deployment.

## Initial review

Deployed to https://outskyz.com. Cloudflare version: `44681331-aad2-4474-9bcf-1ad9daeeb9b2`.

## Findings and changes

- The route transition imposed a 540 ms exit animation and recreated the main subtree on every pathname change. The main element is now stable, without a blocking route veil.
- Hidden navigation links prefetched the whole menu. Header and menu links now prefetch on pointer, keyboard focus, or touch intent. In the same nine-navigation measurement, background prefetch requests fell from 53 across 29 URLs to 32 across 18 URLs; visible content cards still use Next's normal prefetching.
- Below-fold service videos loaded metadata before playback. Both video layers now use `preload="none"`. The documentary's next chapter is preloaded only near the end of the current chapter.
- Catalogue index pages waited for live data before rendering their headings. Packages, Adventures, Destinations, Gallery, and Safety now render their static content outside server-owned Suspense boundaries. Section failures have a local recovery message.
- Four destination menu/footer links pointed to unavailable database records. They now link to the destination index, packages, and travel enquiries. No inactive records were restored.

## Live measurements

Chrome desktop, same scripted sequence, normal motion. These measure navigation to a visible heading and main element with no transition veil, not full-page load or field Core Web Vitals. Network, database latency, and prefetch state affect results.

| Transition target | Before | After |
| --- | ---: | ---: |
| Drone Show | 689 ms | 84 ms |
| Services | 564 ms | 27 ms |
| Flying LED Display | 603 ms | 32 ms |
| Home, first visit | 2,257 ms | 771 ms |
| Services | 590 ms | 19 ms |
| Home, revisit | 591 ms | 42 ms |
| Packages, first visit | 1,092 ms | 1,429 ms |
| Services | 565 ms | 16 ms |
| Contact | 876 ms | 585 ms |

Cold catalogue navigation remains dependent on live server/database responses. The separate full-site sweep recorded one 8.07-second Russia package transition. Three subsequent direct loads succeeded in 1.74, 1.75, and 0.75 seconds; the outlier was not reproduced. Its exact cause cannot be isolated without server tracing. Detail pages await the live catalogue, so removing the client transition cannot eliminate this latency. No persistent server cache was introduced: admin catalogue changes continue to appear on the next server request.

## Verification

- Production build, TypeScript checking, and lint passed.
- Production preview: all 25 sitemap routes, login/signup, service round trips, browser back/forward, and mobile menu passed.
- Live custom domain: the same route/navigation suite passed with no captured page errors; the main DOM element persisted across client navigation.
- 38 Cloudflare integration checks passed against the deployed workers.dev endpoint. The Node HTTP check against the custom domain encountered a connection timeout from this environment; Chrome successfully exercised the custom domain.
- 20 responsive/audit checks passed against production preview.
- Simulated hanging database: Home and Packages headings remained visible, with section recovery after the eight-second query timeout.
- Mobile service video: no MP4 requests before playback, playback succeeded when requested.

Reproduce with `tools/measure-navigation.cjs`, `tools/check-navigation.cjs`, `tools/check-cloudflare.mjs`, and `tools/check-home-loading.cjs`.

WhatsApp package enquiries/payment arrangements, the public email domain, and the designated admin account remain unchanged.
