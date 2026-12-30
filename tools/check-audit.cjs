const p = require("puppeteer-core");
const assert = require("node:assert/strict");
const base = process.argv[2] || "http://localhost:3115";
(async () => {
  const browser = await p.launch({
    executablePath:
      "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
  });
  let checks = 0;
  let page;
  const navigations = [];
  const errors = [];
  try {
    page = await browser.newPage();
    page.on("framenavigated", (frame) => {
      if (frame === page.mainFrame()) navigations.push(frame.url());
    });
    page.on("pageerror", (e) => errors.push(e.message));
    await page.emulateMediaFeatures([
      { name: "prefers-reduced-motion", value: "reduce" },
    ]);
    for (const width of [320, 360, 390, 768, 1024, 1280, 1462]) {
      await page.setViewport({ width, height: 844 });
      for (const path of ["/", "/packages/russia-sky-adventure"]) {
        await page.goto(base + path, {
          waitUntil: "domcontentloaded",
          timeout: 60000,
        });
        assert.ok(
          await page.$eval(
            'header a[href="/"]',
            (e) => e.getBoundingClientRect().width > 80,
          ),
          "Full logo remains visible",
        );
        await page.waitForSelector('main a[aria-label^="Enquire about"]', {
          timeout: 20000,
        });
        assert.equal(
          await page.$$eval("main", (els) => els.length),
          1,
          `${path} main`,
        );
        assert.equal(
          await page.evaluate(
            () => document.documentElement.scrollWidth > innerWidth,
          ),
          false,
          `${width} ${path} overflow`,
        );
        const wrong = await page.$$eval('a[href^="mailto:"]', (els) =>
          els.some((e) => e.href.includes("oudskyz")),
        );
        assert.equal(wrong, false);
        if (path === "/") {
          assert.equal(
            await page.$$eval(
              'nav[aria-label="Choose your experience"] a',
              (els) => els.length,
            ),
            3,
          );
          const first = await page.$eval(
            'main a[aria-label^="Enquire about"]',
            (e) => e.closest("section").getBoundingClientRect().top + scrollY,
          );
          assert.ok(first < 3 * 844, `Offers near top: ${width} y=${first}`);
          if (width === 390)
            await page.screenshot({
              path: ".migration/audit-home-mobile.png",
              fullPage: true,
            });
        } else {
          const ordering = await page.evaluate(() => {
            const c = document.querySelector(
              'main a[aria-label^="Enquire about"]',
            );
            const cost = [...document.querySelectorAll("h2")].find((e) =>
              e.textContent.includes("Historical"),
            );
            return (
              c.getBoundingClientRect().top < cost.getBoundingClientRect().top
            );
          });
          assert.ok(ordering);
          if (width === 390)
            await page.screenshot({
              path: ".migration/audit-package-mobile.png",
              fullPage: true,
            });
        }
        checks++;
      }
    }
    await page.setViewport({ width: 390, height: 844 });
    await page.goto(base + "/services/drone-show", {
      waitUntil: "domcontentloaded",
    });
    assert.equal(await page.$$eval("main", (els) => els.length), 1);
    const plan = await page.$('a[href="/contact?interest=drone-show"]');
    assert.ok(plan);
    await Promise.all([
      page.waitForNavigation({ waitUntil: "networkidle2", timeout: 60000 }),
      plan.click(),
    ]);
    await page.waitForSelector("#contact-interest");
    assert.equal(
      await page.$eval("#contact-interest", (e) => e.value),
      "drone-show",
    );
    await page.evaluate(() => {
      window.open = (url) => {
        window.__draft = url;
        return null;
      };
    });
    await page.type("#contact-name", "Test Visitor");
    await page.type("#contact-email", "visitor@example.com");
    await page.type("#contact-message", "Please discuss our event.");
    await page.type("#contact-location", "Gurugram");
    await page.type("#contact-party", "Wedding");
    await page.click('form button[type="submit"]');
    const draft = await page.evaluate(() => window.__draft);
    assert.ok(draft);
    const message = new URL(draft).searchParams.get("text");
    assert.ok(
      message.includes("Drone Show") &&
        message.includes("Wedding") &&
        message.includes("Gurugram"),
    );
    assert.equal(
      await page.$eval("#contact-name", (e) => e.value),
      "Test Visitor",
    );
    assert.ok(
      (await page.$eval("form", (e) => e.innerText)).includes(
        "Nothing is submitted",
      ),
    );
    await page.select("#contact-interest", "package:russia-sky-adventure");
    await page.type("#contact-party", "2");
    await page.click('form button[type="submit"]');
    const packageMessage = new URL(
      await page.evaluate(() => window.__draft),
    ).searchParams.get("text");
    assert.ok(
      packageMessage.includes("/packages/russia-sky-adventure") &&
        packageMessage.includes("Travellers: 2") &&
        !packageMessage.includes("Wedding"),
    );
    checks += 2;
    for (const path of [
      "/contact",
      "/privacy-policy",
      "/packages/russia-sky-adventure",
    ]) {
      await page.goto(base + path, { waitUntil: "domcontentloaded" });
      await page.waitForFunction(() =>
        document
          .querySelector('meta[property="og:url"]')
          ?.content.endsWith(location.pathname),
      );
      assert.ok(await page.$('a[href="mailto:paradise@outskyz.com"]'));
      checks++;
    }
    await page.goto(base + "/", { waitUntil: "domcontentloaded" });
    await page.keyboard.press("Tab");
    assert.equal(
      await page.evaluate(() => document.activeElement.textContent.trim()),
      "Skip to main content",
    );
    await page.keyboard.press("Enter");
    assert.equal(
      await page.evaluate(() => document.activeElement.id),
      "main-content",
    );
    checks++;
    assert.deepEqual(errors, []);
    console.log(
      `PASS ${checks} audit browser checks: responsive layout, early offers, context, draft-only WhatsApp, email, sharing metadata and skip link.`,
    );
  } catch (error) {
    console.error("DIAGNOSTIC", {
      checks,
      errors,
      navigations: navigations.slice(-8),
      state: await page?.evaluate(() => ({
        url: location.href,
        main: document.querySelector("main")?.innerText.slice(0, 1200),
        fields: [...document.querySelectorAll("input")].map((e) => e.id),
      })),
    });
    throw error;
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
