import assert from "node:assert/strict";
import test from "node:test";
import { secureResponse } from "../cloudflare/security-headers.mjs";

test("security headers preserve streaming, cookies and partial responses", async () => {
  let controller!: ReadableStreamDefaultController;
  const stream = new ReadableStream({
    start(c) {
      controller = c;
    },
  });
  const result = secureResponse(
    new Response(stream, {
      status: 206,
      headers: {
        "Content-Range": "bytes 0-2/10",
        "Content-Type": "video/mp4",
        "Set-Cookie": "session=test; Secure; HttpOnly",
        "X-Powered-By": "Next.js",
      },
    }),
  );
  assert.equal(result.status, 206);
  assert.equal(result.headers.get("Content-Range"), "bytes 0-2/10");
  assert.equal(
    result.headers.get("Set-Cookie"),
    "session=test; Secure; HttpOnly",
  );
  assert.equal(result.headers.get("X-Powered-By"), null);
  assert.equal(result.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(
    result.headers.get("Strict-Transport-Security"),
    "max-age=86400",
  );
  assert.ok(
    !result.headers.get("Content-Security-Policy")?.includes("script-src"),
  );
  controller.enqueue(new TextEncoder().encode("abc"));
  controller.close();
  assert.equal(await result.text(), "abc");
});
