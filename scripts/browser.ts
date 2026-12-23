import { chromium } from "playwright";
import assert from "node:assert/strict";
async function run() {
  const browser = await chromium.launch({
    channel: process.env.BROWSER_CHANNEL || "msedge",
  });
  try {
    const page = await browser.newPage();
    const base = "http://localhost:" + (process.env.WEB_PORT || 3000);
    await page.goto(base, { timeout: 90000 });
    await page.getByRole("heading", { name: /Summer Edit/ }).waitFor();
    for (const width of [360, 768, 1440]) {
      await page.setViewportSize({ width, height: 900 });
      await page
        .locator(".hero img")
        .evaluate((img: HTMLImageElement) => img.decode());
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      await page.locator(".cta").click();
      await page.waitForURL("**/shop");
      await page.getByRole("heading", {name: "Shop All"}).waitFor();
      await page.goto(base);
      console.log(width, "homepage passed");
    }
    await page.goto(base + "/dev/catalogue");
    await page.getByText(/TEE-BLK-M/).waitFor();
    assert.equal(await page.locator(".rows article").count(), 9);
    await page.reload();
    await page.getByText("Sold out").waitFor();
    console.log("Catalogue passed");
  } finally {
    await browser.close();
  }
}
run();
