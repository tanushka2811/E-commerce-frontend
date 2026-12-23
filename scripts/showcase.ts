import assert from "node:assert/strict";
import { chromium } from "playwright";
async function check() {
  const browser = await chromium.launch({ channel: "msedge" });
  try {
    const page = await browser.newPage({
      viewport: { width: 1440, height: 960 },
      deviceScaleFactor: 0.6,
    });
    const errors: string[] = [];
    const requests: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("request", (r) => {
      if (r.url().includes("/v1/")) requests.push(r.url());
    });
    page.setDefaultTimeout(9000);
    const url = "http://localhost:" + (process.env.WEB_PORT || 3001);
    await page.goto(url + "/demo", { timeout: 60000 });
    await page.getByText("Sunday Rib Tee").waitFor();
    await page.evaluate(() => document.fonts.ready);
    assert.equal(await page.locator(".product").count(), 9);
    assert(
      await page
        .locator('meta[name="robots"]')
        .getAttribute("content")
        .then((v) => v?.includes("noindex")),
    );

    await page.locator(".selection").scrollIntoViewIfNeeded();
    await page.locator(".photo").first().waitFor();

    await page.getByRole("button", { name: "Dresses", exact: true }).click();
    assert.equal(await page.locator(".product").count(), 3);
    await page.locator(".photo").first().hover();
    await page.waitForFunction(
      () =>
        getComputedStyle(document.querySelector(".plane")!).transform !==
        "none",
    );
    assert.notEqual(
      await page
        .locator(".plane")
        .first()
        .evaluate((el) => getComputedStyle(el).transform),
      "none",
    );
    await page.locator(".photo").first().click();
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("Escape");
    await page.getByLabel("Next campaign").click();
    await page.getByRole("heading", { name: "True Blue" }).waitFor();
    await page.getByLabel("Previous campaign").click();
    await page.locator(".prints").click();
    await page.getByText("02 / 03").waitFor();
    await page.emulateMedia({ reducedMotion: "reduce" });
    for (const width of [320, 360, 390, 768, 1440]) {
      await page.setViewportSize({ width, height: 820 });
      await page.evaluate(() => window.scrollTo(0, 0));
      await page.waitForTimeout(200);
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
        "overflow " + width,
      );
      assert.equal(
        await page
          .locator(".plane")
          .first()
          .evaluate((el) => getComputedStyle(el).transform),
        "none",
      );
    }
    assert.deepEqual(requests, []);
    assert.deepEqual(errors, []);
    console.log(
      "Demo passed: zero API calls, responsive layout, motion preferences, cards, filters, dialogs, campaign and studio",
    );
  } finally {
    await browser.close();
  }
}
check();
