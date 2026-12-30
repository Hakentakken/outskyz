import { defineCloudflareConfig } from "@opennextjs/cloudflare";
import staticAssetsIncrementalCache from "@opennextjs/cloudflare/overrides/incremental-cache/static-assets-incremental-cache";

// Editorial pages are generated at build time; catalogue routes are dynamic.
// This read-only cache for static pages needs no
// R2, KV, Durable Objects, queues, or paid storage services.
export default defineCloudflareConfig({
  incrementalCache: staticAssetsIncrementalCache,
  enableCacheInterception: true,
});
