import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";

// Integration checks against the actual Worker, locally or after deployment.
// Does not create accounts, change data, send emails, or initiate payments.
const base = new URL(process.argv[2] || "http://localhost:8787");
const prerender = JSON.parse(
  await readFile(".next/prerender-manifest.json", "utf8"),
);
const clips = JSON.parse(await readFile("src/config/documentary.json", "utf8"));
const images = JSON.parse(
  await readFile("src/generated/image-manifest.json", "utf8"),
);
let checks = 0;
async function request(path, options) {
  return fetch(new URL(path, base), {
    signal: AbortSignal.timeout(30_000),
    ...options,
  });
}

// A streamed 200 can contain only the loading shell. Consume the whole response
// and verify the dynamic homepage actually rendered its content.
{
  const response = await request("/");
  assert.equal(response.status, 200, "Homepage response");
  assert.equal(response.headers.get("x-content-type-options"), "nosniff");
  assert.equal(response.headers.get("x-frame-options"), "SAMEORIGIN");
  assert.equal(
    response.headers.get("referrer-policy"),
    "strict-origin-when-cross-origin",
  );
  assert.equal(
    response.headers.get("strict-transport-security"),
    "max-age=86400",
  );
  assert.ok(
    response.headers
      .get("content-security-policy")
      ?.includes("frame-ancestors 'self'"),
  );
  assert.equal(response.headers.get("x-powered-by"), null);
  const html = await response.text();
  assert.match(html, /<h1[\s>]/, "Homepage hero rendered");
  assert.ok(html.includes("paradise@outskyz.com"));
  assert.ok(!html.includes("oudskyz.com"));
  assert.ok(
    html.includes("https://wa.me/918448644178?text="),
    "Homepage enquiries rendered",
  );
  checks++;
}

for (const path of Object.keys(prerender.routes).filter(
  (path) =>
    !path.startsWith("/_") && !["/cart", "/orders", "/checkout"].includes(path),
)) {
  const response = await request(path);
  assert.equal(response.status, 200, `Public route ${path}`);
  assert.ok((await response.text()).length > 0, `Empty page ${path}`);
  checks++;
}
for (const path of ["/admin", "/orders"]) {
  const response = await request(path, { redirect: "manual" });
  assert.equal(response.status, 307, `Protected route ${path}`);
  assert.equal(
    new URL(response.headers.get("location"), base).pathname,
    "/login",
  );
  checks++;
}
for (const path of ["/cart", "/checkout"]) {
  const response = await request(path, { redirect: "manual" });
  assert.ok([307, 308].includes(response.status));
  assert.equal(
    new URL(response.headers.get("location"), base).pathname,
    "/packages",
  );
  checks++;
}

for (const path of [
  "/api/cart/add",
  "/api/checkout/create-order",
  "/api/checkout/verify",
]) {
  const response = await request(path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: "{}",
  });
  assert.equal(response.status, 401, `API authentication ${path}`);
  checks++;
}
const rsc = await request("/packages?_rsc=migration-check", {
  headers: { RSC: "1" },
});
assert.equal(rsc.status, 200);
assert.match(rsc.headers.get("content-type"), /text\/x-component/);
checks++;
for (const clip of clips) {
  const response = await request(clip.src, {
    headers: { Range: "bytes=0-1023" },
  });
  assert.equal(response.status, 206, `Video seeking ${clip.src}`);
  assert.match(response.headers.get("content-type"), /video\/mp4/);
  assert.match(response.headers.get("content-range"), /^bytes 0-1023\//);
  assert.equal((await response.arrayBuffer()).byteLength, 1024);
  checks++;
}
const oldVideo = await request(`/api/drive/${clips[0].id}`, {
  redirect: "manual",
});
assert.equal(oldVideo.status, 308);
assert.equal(
  new URL(oldVideo.headers.get("location"), base).pathname,
  clips[0].src,
);
assert.equal((await request("/api/drive/unknown-file")).status, 404);
checks += 2;
const videoHead = await request(clips[0].src, { method: "HEAD" });
const videoSize = Number(videoHead.headers.get("content-length"));
assert.equal(videoHead.status, 200);
assert.ok(videoSize > 1024);
for (const range of ["bytes=-32", `bytes=${videoSize - 32}-`]) {
  const response = await request(clips[0].src, { headers: { Range: range } });
  assert.equal(response.status, 206, range);
  assert.equal((await response.arrayBuffer()).byteLength, 32);
  checks++;
}
const invalidRange = await request(clips[0].src, {
  headers: { Range: `bytes=${videoSize}-` },
});
assert.equal(invalidRange.status, 416);
assert.equal(invalidRange.headers.get("content-range"), `bytes */${videoSize}`);
checks += 2;
const image = await request(`/_optimized/${Object.values(images)[0]}-640.webp`);
assert.equal(image.status, 200);
assert.match(image.headers.get("content-type"), /image\/webp/);
assert.match(image.headers.get("cache-control"), /immutable/);
checks++;
assert.equal((await request("/missing-page-migration-check")).status, 404);
checks++;
console.log(
  `Passed ${checks} Cloudflare integration checks against ${base.origin}.`,
);
