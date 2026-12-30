const p = require("puppeteer-core"),
  fs = require("node:fs");
const base = process.argv[2] || "https://outskyz.com";
const output = process.argv[3] || ".migration/navigation-timing.json";
(async () => {
  const b = await p.launch({
    executablePath:
      "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
    headless: true,
  });
  try {
    const page = await b.newPage();
    await page.setViewport({ width: 1462, height: 900 });
    const log = [];
    let start = Date.now();
    page.on("request", (r) => {
      if (r.url().includes("_rsc") || r.isNavigationRequest())
        log.push({
          event: "request",
          t: Date.now() - start,
          url: r.url().replace(/\?_rsc=.*/, ""),
          prefetch: r.headers()["next-router-prefetch"],
          type: r.resourceType(),
        });
    });
    page.on("console", (m) => {
      if (m.type() === "error")
        log.push({ event: "error", text: m.text().slice(0, 300) });
    });
    page.on("pageerror", (e) =>
      log.push({ event: "pageerror", text: e.message }),
    );
    await page.goto(base + "/services", {
      waitUntil: "networkidle2",
      timeout: 60000,
    });
    const paths = [
      "/services/drone-show",
      "/services",
      "/services/flying-led-display",
      "/",
      "/services",
      "/",
      "/packages",
      "/services",
      "/contact",
    ];
    const times = [];
    for (const path of paths) {
      await page.evaluate(() => {
        window.__states = [];
        window.__observer?.disconnect();
        window.__observer = new MutationObserver(() =>
          window.__states.push({
            t: performance.now(),
            path: location.pathname,
            h: document.querySelector("h1")?.textContent,
            loading: document
              .querySelector("main")
              ?.innerText.includes("Your next chapter"),
          }),
        );
        window.__observer.observe(document.querySelector("main"), {
          childList: true,
          subtree: true,
        });
      });
      let link = await page.$(`a[href="${path}"]`);
      if (!link) throw new Error("Missing " + path);
      const t = Date.now();
      await link.evaluate((e) => e.click());
      await page.waitForFunction(
        (path) =>
          location.pathname === path &&
          document.querySelector("h1") &&
          parseFloat(getComputedStyle(document.querySelector("main")).opacity) >
            0.95 &&
          !document.querySelector(".route-veil"),
        { timeout: 30000 },
        path,
      );
      const first = Date.now() - t;
      await new Promise((r) => setTimeout(r, 1200));
      const state = await page.evaluate(() => ({
        heading: document.querySelector("h1")?.textContent,
        changes: window.__states,
        resources: performance
          .getEntriesByType("resource")
          .filter((r) => r.name.includes("_rsc"))
          .slice(-8)
          .map((r) => ({
            url: r.name.split("?")[0],
            ms: Math.round(r.duration),
            bytes: r.transferSize,
          })),
        video: [...document.querySelectorAll("video")].map((v) => ({
          src: v.currentSrc,
          preload: v.preload,
          paused: v.paused,
        })),
      }));
      times.push({ path, first, ...state });
      console.log(path, first, "ms", JSON.stringify(state.changes));
    }
    fs.writeFileSync(output, JSON.stringify({ times, log }, null, 2));
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
