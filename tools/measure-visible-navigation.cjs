const p = require("puppeteer-core");
const fs = require("node:fs");
const base = process.argv[2] || "https://outskyz.com";
const output = process.argv[3] || ".migration/visible-navigation.json";
(async () => {
  const browser = await p.launch({
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
  });
  const results = [];
  try {
    for (const mobile of [false, true]) {
      const context = await browser.createBrowserContext();
      const page = await context.newPage();
      await page.setViewport(
        mobile
          ? { width: 390, height: 844, isMobile: true, hasTouch: true }
          : { width: 1462, height: 900 },
      );
      const cdp = await page.createCDPSession();
      await cdp.send("Network.enable");
      await cdp.send("Network.emulateNetworkConditions", {
        offline: false,
        latency: 100,
        downloadThroughput: 500000,
        uploadThroughput: 125000,
      });
      await cdp.send("Emulation.setCPUThrottlingRate", { rate: 4 });
      const errors = [];
      page.on("pageerror", (e) => errors.push(e.message));
      await page.goto(base + "/services", {
        waitUntil: "networkidle2",
        timeout: 90000,
      });
      for (const [path, heading] of [
        ["/", "Live the"],
        ["/services", "Choose your sky show"],
        ["/services/drone-show", "Drone Show"],
        ["/services/flying-led-display", "Flying LED Display"],
        ["/services", "Choose your sky show"],
      ]) {
        let selector;
        if (mobile) {
          await page.click('button[aria-label="Open menu"]');
          selector = '[role="dialog"] a[href="' + path + '"]';
        } else {
          if (path.startsWith("/services/"))
            await page.click(
              'nav[aria-label="Main"] button[aria-controls="nav-panel-aerial-shows"]',
            );
          selector = 'nav[aria-label="Main"] a[href="' + path + '"]';
        }
        await page.waitForSelector(selector, { visible: true });
        // A short, consistent time to read the opened menu; no artificial cache warmup.
        await new Promise((r) => setTimeout(r, 300));
        const start = Date.now();
        await page.click(selector);
        await page.waitForFunction(
          (path, heading) =>
            location.pathname === path &&
            document.querySelector("h1")?.textContent.includes(heading) &&
            Number(getComputedStyle(document.querySelector("h1")).opacity) >=
              0.95 &&
            !document.querySelector('[role="dialog"]'),
          { timeout: 30000 },
          path,
          heading,
        );
        const ms = Date.now() - start;
        results.push({ mobile, path, ms });
        console.log(JSON.stringify({ mobile, path, ms }));
        await new Promise((r) => setTimeout(r, 500));
      }
      if (errors.length) throw new Error(errors.join("\n"));
      await context.close();
    }
    fs.writeFileSync(output, JSON.stringify(results, null, 2));
  } finally {
    await browser.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
