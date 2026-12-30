const http = require("node:http");
const { spawn } = require("node:child_process");
const p = require("puppeteer-core");
const assert = require("node:assert/strict");
(async () => {
  let reads = 0;
  const mock = http.createServer((req, res) => {
    reads++; /* Deliberately never answer: exercise the real server-side timeout. */
  });
  await new Promise((r) => mock.listen(3114, "127.0.0.1", r));
  const dev = spawn(
    process.execPath,
    ["node_modules/next/dist/bin/next", "dev", "--port", "3113"],
    {
      env: {
        ...process.env,
        NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:3114",
      },
      stdio: ["ignore", "pipe", "pipe"],
    },
  );
  let logs = "";
  dev.stdout.on("data", (b) => (logs += b));
  dev.stderr.on("data", (b) => (logs += b));
  let browser;
  try {
    for (let i = 0; i < 120 && !logs.includes("Ready in"); i++)
      await new Promise((r) => setTimeout(r, 500));
    assert.ok(logs.includes("Ready in"), "Dev server ready");
    browser = await p.launch({
      executablePath:
        "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe",
      headless: true,
    });
    const page = await browser.newPage();
    const navigation = page.goto("http://localhost:3113", {
      waitUntil: "domcontentloaded",
      timeout: 90000,
    });
    await page.waitForSelector("h1", { visible: true, timeout: 90000 });
    assert.match(await page.$eval("h1", (e) => e.textContent), /Live the/);
    assert.ok(reads >= 4, "Catalogue requests are pending");
    const states = await page.$$eval("[role=status]", (els) =>
      els.map((e) => e.textContent),
    );
    assert.ok(
      states.some((t) => t.includes("Loading packages")),
      "Hero appears while catalogue is loading",
    );
    assert.ok(
      !states.some((t) => t.includes("Your next chapter")),
      "Full-page loader does not obscure hero",
    );
    await page.waitForFunction(
      () =>
        document.body.innerText.includes(
          "Packages are temporarily unavailable",
        ),
      { timeout: 20000 },
    );
    assert.ok(await page.$("h1"), "Homepage survives catalogue failure");
    await navigation;
    const packageNavigation = page.goto("http://localhost:3113/packages", { waitUntil: "domcontentloaded", timeout: 60000 });
    await page.waitForFunction(() => document.querySelector("h1")?.textContent.includes("CHOOSE YOUR ADVENTURE"), { timeout: 60000 });
    assert.ok((await page.$$eval("[role=status]", els => els.map(e => e.textContent))).some(text => text.includes("Loading packages")), "Package heading appears before database results");
    await page.waitForFunction(() => document.body.innerText.includes("Packages are temporarily unavailable"), { timeout: 20000 });
    await packageNavigation;
    assert.match(await page.$eval("h1", e => e.textContent), /CHOOSE YOUR ADVENTURE/);
    console.log(
      "PASS: hero renders while all four database requests hang; timeout replaces section loaders with recovery controls; homepage and package index stay usable.",
    );
  } catch (e) {
    console.error(e);
    process.exitCode = 1;
  } finally {
    if (browser) await browser.close();
    spawn("taskkill", ["/pid", String(dev.pid), "/T", "/F"], {
      stdio: "ignore",
    });
    mock.closeAllConnections();
    mock.close();
  }
})();
