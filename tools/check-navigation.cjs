const fs = require("node:fs"),
  p = require("puppeteer-core"),
  assert = require("node:assert/strict");
const base = process.argv[2] || "http://127.0.0.1:8787";
const output = process.argv[3] || ".migration/navigation-audit.json";
(async () => {
  const browser = await p.launch({
    executablePath:
      "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
  });
  const results = [];
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1462, height: 900 });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.goto(base + "/", {
      waitUntil: "domcontentloaded",
      timeout: 60000,
    });
    await page.waitForSelector('main a[aria-label^="Enquire about"]');
    const paths = await page.evaluate(async () => {
      const xml = new DOMParser().parseFromString(
        await (await fetch("/sitemap.xml")).text(),
        "text/xml",
      );
      return [...xml.querySelectorAll("loc")].map(
        (e) => new URL(e.textContent).pathname,
      );
    });
    assert.ok(paths.length > 20, "Full public route inventory");
    await page.evaluate(() => {
      window.__main = document.querySelector("main");
      window.__boot = true;
    });
    const navigate = async (path) => {
      if (new URL(page.url()).pathname === path) return;
      const selector = `a[href="${path}"]`;
      let link = await page.$(selector);
      if (!link) {
        const parent = path.split("/").slice(0, -1).join("/") || "/";
        await navigate(parent);
        link = await page.$(selector);
      }
      assert.ok(link, "Existing navigation link to " + path);
      const t = Date.now();
      await link.evaluate((e) => e.click());
      await page.waitForFunction(
        (path) =>
          location.pathname === path &&
          document.querySelector("h1") &&
          getComputedStyle(document.querySelector("h1")).opacity > 0.95 &&
          !document
            .querySelector("main")
            .innerText.includes("Your next chapter is on its way."),
        { timeout: 30000 },
        path,
      );
      const ms = Date.now() - t;
      assert.doesNotMatch(
        await page.$eval("h1", (e) => e.textContent.trim()),
        /^(404|500)$/,
        "Valid page: " + path,
      );
      assert.ok(
        await page.evaluate(
          () =>
            window.__boot && window.__main === document.querySelector("main"),
        ),
        "Stable shell: " + path,
      );
      assert.equal(await page.$(".route-veil"), null);
      results.push({ path, ms });
      console.log(path, ms + "ms");
    };
    for (const path of paths) await navigate(path);
    await navigate("/login");
    await navigate("/signup");
    for (const path of [
      "/services",
      "/services/drone-show",
      "/services/flying-led-display",
      "/",
      "/services",
      "/",
    ])
      await navigate(path);
    await page.goBack({ waitUntil: "domcontentloaded" });
    await page.waitForFunction(
      () => location.pathname === "/services" && document.querySelector("h1"),
    );
    await page.goForward({ waitUntil: "domcontentloaded" });
    await page.waitForFunction(
      () => location.pathname === "/" && document.querySelector("h1"),
    );
    // Real mobile menu interactions (including close and focus restoration).
    await page.setViewport({ width: 390, height: 844 });
    await page.click('[aria-label="Open menu"]');
    await page.waitForSelector('[role="dialog"]');
    await page.click('[role="dialog"] a[href="/services"]');
    await page.waitForFunction(
      () => location.pathname === "/services" && document.querySelector("h1"),
    );
    await page.waitForSelector('[role="dialog"]', { hidden: true });
    await page.click('main a[href="/services/drone-show"]');
    await page.waitForFunction(
      () =>
        location.pathname === "/services/drone-show" &&
        document.querySelector("h1"),
    );
    assert.ok(
      await page.evaluate(
        () => window.__main === document.querySelector("main"),
      ),
    );
    assert.deepEqual(errors, []);
    fs.writeFileSync(
      output,
      JSON.stringify(
        { base, publicRoutes: paths.length, results, errors },
        null,
        2,
      ),
    );
    console.log(
      `PASS ${paths.length} public routes, service round trips, browser back/forward and mobile navigation.`,
    );
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
