const p = require("puppeteer-core");
const assert = require("node:assert/strict");
(async () => {
  const b = await p.launch({
    executablePath: "C:/Program Files/Google/Chrome/Application/chrome.exe",
    headless: true,
  });
  try {
    const page = await b.newPage();
    await page.setViewport({ width: 1462, height: 900 });
    await page.goto(
      (process.argv[2] || "https://outskyz.com") + "/services/drone-show",
      { waitUntil: "networkidle2", timeout: 60000 },
    );
    await page.evaluate(() =>
      window.scrollTo({ top: 1600, behavior: "instant" }),
    );
    await new Promise((r) => setTimeout(r, 600));
    await page.evaluate(() => {
      window.__scroll = [];
      const record = () => {
        window.__scroll.push({
          t: Math.round(performance.now()),
          path: location.pathname,
          y: Math.round(scrollY),
        });
        if (window.__scroll.length < 180) requestAnimationFrame(record);
      };
      requestAnimationFrame(record);
    });
    await page.click('nav[aria-label="Main"] a[href="/"]');
    await page.waitForFunction(
      () =>
        location.pathname === "/" &&
        document.querySelector("h1")?.textContent.includes("Live the"),
    );
    await new Promise((r) => setTimeout(r, 1200));
    const result = await page.evaluate(() => ({
      attribute: document.documentElement.dataset.scrollBehavior,
      frames: window.__scroll.filter(
        (v, i, a) => i === 0 || v.path !== a[i - 1].path || v.y !== a[i - 1].y,
      ),
    }));
    assert.equal(result.attribute, "smooth");
    assert.equal(
      result.frames[0].y,
      1600,
      "Start from a scrolled service page",
    );
    const homeFrames = result.frames.filter((frame) => frame.path === "/");
    assert.ok(homeFrames.length > 0);
    assert.equal(homeFrames.at(-1).y, 0, "New page resets to the top");
    assert.ok(
      !homeFrames.some((frame) => frame.y > 0 && frame.y < 1600),
      "No animated scroll through the new page",
    );
    console.log(
      "PASS instant scroll reset from service detail to Home",
      JSON.stringify(result),
    );
  } finally {
    await b.close();
  }
})().catch((e) => {
  console.error(e);
  process.exitCode = 1;
});
