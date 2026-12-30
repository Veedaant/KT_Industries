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

test("The tyre follows scroll to the footer and respects motion preferences", async () => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/");
  const wheel = page.locator(".traveller");
  const image = wheel.locator("img");
  assert.equal(
    await image.evaluate((el) => getComputedStyle(el).animationName),
    "none",
  );
  await page.emulateMedia({ reducedMotion: "no-preference" });
  const pause = page.getByLabel("Pause tyre animation");
  await pause.click();
  assert.equal(
    await image.evaluate((el) => getComputedStyle(el).animationPlayState),
    "paused",
  );
  await page.getByLabel("Resume tyre animation").click();
  assert.equal(
    await image.evaluate((el) => getComputedStyle(el).animationPlayState),
    "running",
  );
  for (const width of [1440, 375]) {
    await page.setViewportSize({ width, height: 850 });
    const sample = async (y) =>
      page.evaluate(async (y) => {
        window.scrollTo({ top: y, behavior: "instant" });
        await new Promise((resolve) =>
          requestAnimationFrame(() =>
            requestAnimationFrame(() => requestAnimationFrame(resolve)),
          ),
        );
        const wheel = document.querySelector(".traveller"),
          rect = wheel.getBoundingClientRect();
        return {
          center: rect.top + rect.height / 2,
          right: rect.right,
          width: rect.width,
          turn: wheel.style.getPropertyValue("--turn"),
        };
      }, y);
    const start = await sample(0),
      middle = await sample(1200),
      end = await sample(100000);
    assert.ok(start.width > 200 && middle.width < 55);
    assert.ok(
      middle.center > start.center &&
        end.center > middle.center &&
        end.center < 850,
    );
    assert.ok(end.right <= width && end.right > width - 40);
    assert.notEqual(middle.turn, end.turn);
    assert.equal((await sample(0)).width, start.width);
  }
});
