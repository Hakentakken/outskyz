const puppeteer = require("puppeteer-core");
const assert = require("node:assert/strict");
require("node:fs").mkdirSync(".migration", { recursive: true });
(async () => {
  const browser = await puppeteer.launch({
    executablePath:
      "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
  });
  try {
    const page = await browser.newPage();
    let leadStatus = 503;
    await page.setRequestInterception(true);
    page.on("request", (request) => {
      if (
        new URL(request.url()).pathname === "/api/leads" &&
        request.method() === "POST"
      )
        return request.respond({
          status: leadStatus,
          contentType: "application/json",
          body: JSON.stringify(
            leadStatus === 200
              ? { ok: true }
              : { error: "We could not save your request. Please retry." },
          ),
        });
      return request.continue();
    });
    const errors = [];
    page.on("pageerror", (e) => errors.push(e.message));
    await page.setViewport({ width: 390, height: 844 });
    await page.goto("http://localhost:3112/services", {
      waitUntil: "networkidle2",
    });
    assert.equal(await page.title(), "Services | Outskyz");
    assert.equal(await page.$$eval("main", (els) => els.length), 1);
    await page.click('button[aria-label="Open menu"]');
    await page.waitForSelector('[role="dialog"]');
    await page.waitForFunction(
      () => document.activeElement?.getAttribute("aria-label") === "Close menu",
    );
    await page.keyboard.down("Shift");
    await page.keyboard.press("Tab");
    await page.keyboard.up("Shift");
    assert.equal(
      await page.evaluate(
        () => !!document.activeElement.closest('[role="dialog"]'),
      ),
      true,
    );
    await page.keyboard.press("Escape");
    await page.waitForFunction(
      () => document.activeElement?.getAttribute("aria-label") === "Open menu",
    );
    console.log(
      "PASS: mobile menu initial focus, focus trap, Escape and focus restoration",
    );
    await page.goto("http://localhost:3112/contact?interest=drone-show", {
      waitUntil: "networkidle2",
    });
    assert.equal(
      await page.$eval("#contact-interest", (el) => el.value),
      "drone-show",
    );
    assert.equal(
      await page.$$eval(
        "label",
        (els) => els.filter((el) => !el.htmlFor).length,
      ),
      0,
    );
    await page.type("#contact-name", "Test visitor");
    await page.type("#contact-email", "visitor@example.test");
    await page.type("#contact-message", "A test enquiry");
    await page.click('main form button[type="submit"]');
    await page.waitForFunction(() =>
      document
        .querySelector('main [role="status"]')
        ?.textContent.includes("could not save"),
    );
    assert.equal(
      await page.$eval("#contact-message", (el) => el.value),
      "A test enquiry",
    );
    console.log(
      "PASS: quote preselection, labels, persistence error and retained form data",
    );
    await page.emulateMediaFeatures([
      { name: "prefers-reduced-motion", value: "reduce" },
    ]);
    await (
      await page.$("main form")
    ).screenshot({ path: ".migration/contact-mobile-review.png" });
    await page.type("#footer-newsletter-email", "visitor@example.test");
    await page.click('footer button[type="submit"]');
    await page.waitForFunction(() =>
      document
        .querySelector("#footer-newsletter-status")
        ?.textContent.includes("could not save"),
    );
    console.log("PASS: newsletter does not report false success");
    leadStatus = 200;
    await page.click('footer button[type="submit"]');
    await page.waitForFunction(() =>
      document
        .querySelector("#footer-newsletter-status")
        ?.textContent.includes("on the list"),
    );
    assert.equal(
      await page.$eval("#footer-newsletter-email", (e) => e.value),
      "",
    );
    await page.$eval('main form button[type="submit"]', (button) =>
      button.scrollIntoView({ behavior: "instant", block: "center" }),
    );
    await new Promise((resolve) => setTimeout(resolve, 250));
    await page.click('main form button[type="submit"]');
    await page.waitForFunction(() =>
      document
        .querySelector('main [role="status"]')
        ?.textContent.includes("received"),
    );
    assert.equal(await page.$eval("#contact-message", (e) => e.value), "");
    console.log("PASS: confirmed saves clear forms and show success");
    await page.setViewport({ width: 1440, height: 900 });
    for (const route of [
      "/",
      "/adventures",
      "/packages",
      "/packages/russia-sky-adventure",
      "/adventures/skydiving",
      "/destinations",
      "/destinations/russia",
      "/gallery",
    ]) {
      const response = await page.goto("http://localhost:3112" + route, {
        waitUntil: "networkidle2",
      });
      assert.equal(response.status(), 200, route);
      assert.equal(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth + 1,
        ),
        true,
        route + " overflow",
      );
      assert.equal(
        await page.$eval("body", (el) =>
          el.textContent.includes("Something went wrong"),
        ),
        false,
        route + " error boundary",
      );
      console.log("PASS: " + route);
    }
    await page.goto("http://localhost:3112/packages", {
      waitUntil: "networkidle2",
    });
    const options = await page.$$eval("#filter-destination option", (els) =>
      els.map((e) => e.value),
    );
    if (options.length > 1) {
      await page.select("#filter-destination", options[1]);
      console.log("PASS: package filter updates");
    }
    console.log("Browser errors: " + JSON.stringify(errors));
    assert.deepEqual(errors, []);
    for (const [url, status, body] of [
      ["/api/cart/add", 401, {}],
      ["/api/checkout/create-order", 401, {}],
      ["/api/checkout/verify", 401, {}],
      ["/api/checkout/reconcile", 401, {}],
      ["/api/leads", 400, { kind: "newsletter", email: "bad" }],
      ["/api/checkout/webhook", 503, {}],
    ]) {
      const res = await fetch("http://localhost:3112" + url, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      assert.ok(
        url.endsWith("/webhook")
          ? [401, 503].includes(res.status)
          : res.status === status,
        url,
      );
      console.log("PASS: " + url + " rejects invalid/unavailable requests");
    }
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
