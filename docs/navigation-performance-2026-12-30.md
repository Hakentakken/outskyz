# Navigation performance review — 30 December 2026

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
