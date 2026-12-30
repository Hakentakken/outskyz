const assert = require("node:assert/strict");
const fs = require("node:fs");
const p = require("puppeteer-core");
const base = process.argv[2] || "http://127.0.0.1:8787";
const sdkChunks = fs
  .readdirSync(".next/static/chunks")
  .filter(
    (f) =>
      f.endsWith(".js") &&
      fs
        .readFileSync(".next/static/chunks/" + f, "utf8")
        .includes("@supabase/supabase-js.traceContextExtractor"),
  );
assert.ok(sdkChunks.length, "Locate built auth SDK for network assertions");
(async () => {
  const browser = await p.launch({
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1462, height: 900 });
    const requests = [];
    page.on("request", (r) => requests.push(r.url()));
    await page.goto(base, { waitUntil: "networkidle2", timeout: 60000 });
    await page.waitForSelector('a[aria-label="Sign in to your account"]');
    await new Promise((r) => setTimeout(r, 2000));
    const sdkLoaded = () =>
      requests.some((u) => sdkChunks.some((f) => u.includes(f)));
    assert.equal(
      sdkLoaded(),
      false,
      "Guest browsing does not download the auth SDK",
    );
    assert.equal(
      requests.some((u) => u.includes(".mp4")),
      false,
      "No automatic video download",
    );
    await page.click('button[aria-label="Play the Outskyz documentary"]');
    await page.waitForFunction(
      () => {
        const v = document.querySelector("video");
        return v && !v.paused && v.currentTime > 0.1;
      },
      { timeout: 30000 },
    );
    console.log(
      "PASS guest homepage skips auth SDK/video; documentary plays on request",
    );
    await page.click('a[aria-label="Sign in to your account"]');
    await page.waitForFunction(() => location.pathname === "/login");
    await page.waitForSelector('input[type="password"]');
    for (let i = 0; i < 30 && !sdkLoaded(); i++)
      await new Promise((r) => setTimeout(r, 100));
    assert.ok(sdkLoaded(), "Account navigation initializes authentication");
    console.log("PASS account navigation loads auth SDK");
    const sessionContext = await browser.createBrowserContext();
    const returning = await sessionContext.newPage();
    // A cookie marker tests initialization only, not a forged authenticated session.
    await sessionContext.setCookie({
      name: "sb-loading-test-auth-token.0",
      value: "test-marker",
      url: base,
    });
    let restored = false;
    returning.on("request", (r) => {
      if (sdkChunks.some((f) => r.url().includes(f))) restored = true;
    });
    await returning.goto(base, { waitUntil: "networkidle2", timeout: 60000 });
    for (let i = 0; i < 30 && !restored; i++)
      await new Promise((r) => setTimeout(r, 100));
    assert.ok(
      restored,
      "Cookie-bearing visitors initialize auth on public routes",
    );
    console.log("PASS existing-session bootstrap remains enabled");
    await sessionContext.close();
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
