import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { chromium } from "playwright-core";

let browser, page;
const errors = [];
before(async () => {
  browser = await chromium.launch({
    executablePath: process.env.CHROME_PATH || "/usr/bin/chromium",
  });
  page = await browser.newPage({
    baseURL: "http://localhost:" + (process.env.TEST_PORT || 3000),
    reducedMotion: "reduce",
  });
  page.on("pageerror", (e) => errors.push(e.message));
  page.on("console", (msg) => {
    if (msg.type() === "error") errors.push(msg.text());
  });
  page.setDefaultTimeout(10000);
});
after(async () => {
  await browser?.close();
  assert.deepEqual(errors, []);
});

test("Public pages load, images decode, and layouts fit", async () => {
  const sitemap = await page.request.get("/sitemap.xml");
  const paths = Array.from(
    (await sitemap.text()).matchAll(/<loc>(.*?)<\/loc>/g),
    (m) => new URL(m[1]).pathname,
  );
  assert.ok(paths.includes("/products/carbon-char"));
  for (const path of [...paths, "/admin"]) {
    assert.ok((await page.goto(path)).ok(), path);
    await page.evaluate(() =>
      Promise.all(
        [...document.images].map((img) => {
          const probe = new Image();
          probe.src = img.currentSrc || img.src;
          return probe.decode();
        }),
      ),
    );
    for (const width of [375, 768, 1024, 1440]) {
      await page.setViewportSize({ width, height: 850 });
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        path + " at " + width,
      );
    }
  }
});
test("Escape restores focus through both mobile menu levels", async () => {
  await page.setViewportSize({ width: 375, height: 810 });
  await page.goto("/");
  const nav = page.getByLabel("Toggle navigation");
  const products = page.getByLabel("Toggle products");
  await nav.click();
  await products.click();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Escape");
  assert.ok(await products.evaluate((el) => el === document.activeElement));
  await page.keyboard.press("Escape");
  assert.ok(await nav.evaluate((el) => el === document.activeElement));
  assert.equal(await nav.getAttribute("aria-expanded"), "false");
});
test("Only commercial enquiries ask for shipment details", async () => {
  await page.goto("/products/pyrolysis-gas");
  await page.waitForLoadState("networkidle");
  const topic = page.locator("[name=product]");
  assert.match(await topic.inputValue(), /process enquiry/);
  assert.equal(await page.locator("[name=quantity]").count(), 0);
  await topic.selectOption("Carbon Char");
  await page.locator("[name=quantity]").waitFor();
  await page.getByText("Submit Enquiry").click();
  await page.locator("[name=quantity][aria-invalid=true]").waitFor();
  await topic.selectOption("General partnership");
  await page.locator("[name=quantity]").waitFor({ state: "detached" });
  await page.goto("/products/carbon-char");
  assert.equal(await topic.inputValue(), "Carbon Char");
});
test("Anonymous visitors cannot read or edit enquiries", async () => {
  assert.equal((await page.request.get("/api/enquiries")).status(), 401);
  assert.equal(
    (await page.request.patch("/api/enquiries", { data: {} })).status(),
    401,
  );
});

test("Reduced-motion journey moves in both directions, opens product details and skips to contact", async () => {
  for (const width of [1440, 768, 375]) {
    await page.setViewportSize({ width, height: 850 });
    await page.goto("/");
    const story = page.locator(".journey");
    await page.waitForLoadState("networkidle");
    assert.equal(await story.locator("canvas").count(), 0);
    const jump = async (label, step) => {
      await page.getByRole("button", { name: label, exact: true }).click();
      await page.waitForSelector('.journey[data-step="' + step + '"]');
      assert.ok(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
    };
    await jump("Explore Our Process", 1);
    await jump("Preparation", 2);
    await jump("Pyrolysis", 3);
    await jump("Condensation", 4);
    await jump("Resource Recovery", 5);
    for (const button of await page.locator(".samples button").all()) {
      await button.click();
      await page.getByRole("dialog").waitFor();
      assert.match(
        await page.locator("dialog a").getAttribute("href"),
        /^\/products\/.+#quote$/,
      );
      await page.keyboard.press("Escape");
    }
    await jump("Sustainability", 6);
    await jump("Contact", 7);
    await jump("Waste Tyres", 0);
    await page.getByText("Skip Animation").click();
    await page.waitForFunction(() => document.activeElement.id === "company");
    await page
      .locator("#company form button[type=submit], #company form button")
      .first()
      .click();
    await page.locator("#company [name=name][aria-invalid=true]").waitFor();
  }
});
test("A browser without WebGL retains the full chapter selector", async () => {
  const light = await browser.newPage({
    baseURL: "http://localhost:" + (process.env.TEST_PORT || 3000),
  });
  await light.addInitScript(() => {
    const original = HTMLCanvasElement.prototype.getContext;
    HTMLCanvasElement.prototype.getContext = function (type, ...args) {
      return type === "webgl2" ? null : original.call(this, type, ...args);
    };
  });
  await light.goto("/", { waitUntil: "networkidle" });
  await light.locator(".journeyNav button").nth(2).click();
  await light.waitForSelector('.journey[data-step="3"]');
  assert.equal(await light.locator("canvas").count(), 0);
  await light.close();
});
