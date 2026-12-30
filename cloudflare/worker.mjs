import nextWorker from "../.open-next/worker.js";
import { secureResponse } from "./security-headers.mjs";
import videoSizes from "../src/generated/video-sizes.json" with { type: "json" };
export * from "../.open-next/worker.js";

/** Stream only the requested bytes; never buffer a whole video in Worker memory. */
function sliceStream(body, start, end) {
  const reader = body.getReader();
  let offset = 0;
  return new ReadableStream({
    async pull(controller) {
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) { controller.close(); return; }
          const chunkStart = offset;
          offset += value.byteLength;
          if (offset <= start) continue;
          const from = Math.max(0, start - chunkStart);
          const to = Math.min(value.byteLength, end + 1 - chunkStart);
          controller.enqueue(value.subarray(from, to));
          if (offset > end) {
            controller.close();
            await reader.cancel();
          }
          return;
        }
      } catch (error) { controller.error(error); }
    },
    cancel(reason) { return reader.cancel(reason); },
  });
}

async function serveVideo(request, env) {
  const assetRequest = new Request(request);
  assetRequest.headers.delete("range");
  assetRequest.headers.delete("if-range");
  const response = await env.ASSETS.fetch(assetRequest);
  if (response.status !== 200) return response;

  const headers = new Headers(response.headers);
  headers.set("Accept-Ranges", "bytes");
  const size = videoSizes[decodeURI(new URL(request.url).pathname)] || Number(headers.get("Content-Length"));
  if (size) headers.set("Content-Length", String(size));
  const range = request.headers.get("range")?.match(/^bytes=(\d*)-(\d*)$/);
  const validator = request.headers.get("if-range");
  const validatorMatches = !validator || validator === headers.get("etag") ||
    (headers.has("last-modified") && !Number.isNaN(Date.parse(validator)) &&
      Date.parse(validator) >= Date.parse(headers.get("last-modified")));
  if (request.method !== "GET" || !range || !size || !validatorMatches) {
    return new Response(response.body, { status: 200, headers });
  }

  const start = range[1] ? Number(range[1]) : Math.max(0, size - Number(range[2]));
  const end = range[1] && range[2] ? Math.min(Number(range[2]), size - 1) : size - 1;
  if ((!range[1] && !range[2]) || !Number.isSafeInteger(start) ||
      !Number.isSafeInteger(end) || start >= size || start > end) {
    await response.body?.cancel();
    headers.set("Content-Range", `bytes */${size}`);
    headers.set("Content-Length", "0");
    return new Response(null, { status: 416, headers });
  }
  headers.set("Content-Range", `bytes ${start}-${end}/${size}`);
  headers.set("Content-Length", String(end - start + 1));
  return new Response(sliceStream(response.body, start, end), { status: 206, headers });
}

const worker = {
  async fetch(request, env, ctx) {
    const url = new URL(request.url);
    if (url.hostname === "www.outskyz.com") {
      url.hostname = "outskyz.com";
      url.protocol = "https:";
      return secureResponse(Response.redirect(url.toString(), 308));
    }
    const path = url.pathname;
    if (path.startsWith("/resources/") && path.endsWith(".mp4") &&
        (request.method === "GET" || request.method === "HEAD")) {
      return secureResponse(await serveVideo(request, env));
    }
    return secureResponse(await nextWorker.fetch(request, env, ctx));
  },
};

export default worker;
