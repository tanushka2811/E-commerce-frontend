import { chromium } from "playwright";
import assert from "node:assert/strict";
async function run() {
  const browser = await chromium.launch({ channel: "msedge" });
  try {
    const page = await browser.newPage();
    const base = "http://localhost:" + (process.env.WEB_PORT || 3001);
    const errors: string[] = [];
    page.on("pageerror", (e) => errors.push(e.message));
    page.on("console", (m) => {
      if (/hydration|did not match/i.test(m.text())) errors.push(m.text());
    });
    page.setDefaultTimeout(12000);
    let storeCalls = 0;
    page.on("request", (r) => {
      if (r.url().endsWith("/v1/store")) storeCalls++;
    });
    await page.goto(base + "/shop", { timeout: 60000 });
    await page.locator(".product").first().waitFor();
    assert.equal(storeCalls, 1);
    assert.equal(await page.locator(".product").count(), 9);
    assert.equal(
      await page
        .locator("footer a")
        .filter({ hasText: /Client preview|Design|Development catalogue/ })
        .count(),
      0,
    );
    assert(!(await page.locator("body").innerText()).includes("Canvas Tote"));
    for (const width of [360, 768, 1440]) {
      await page.setViewportSize({ width, height: 860 });
      assert(
        await page.evaluate(
          () => document.documentElement.scrollWidth <= innerWidth,
        ),
      );
      const open = page
        .locator(".product")
        .filter({ hasText: "Everyday Tee" })
        .getByText("View sizes");
      await open.focus();
      await page.keyboard.press("Enter");
      await page.getByText("L · Sold out").waitFor();
      assert(await page.getByText("L · Sold out").isDisabled());
      await page.keyboard.press("Escape");
      await page.waitForFunction(
        () => document.activeElement?.textContent === "View sizes",
      );
      console.log(width, "fit and focus passed");
    }
    await page.getByLabel("Open bag, 0 items").click();
    await page.getByText("Your bag is empty.").waitFor();
    await page.keyboard.press("Escape");
    await page.getByLabel("Save Tide Maxi Dress").click();
    await page.getByLabel("Preview Tide Maxi Dress").click();
    await page.getByRole("button", { name: "M", exact: true }).click();
    await page.getByText("Add to bag").click();
    await page.getByLabel("Increase quantity").click();
    await page.reload();
    await page.getByLabel("Open bag, 2 items").click();
    await page.getByLabel("Remove Tide Maxi Dress").click();
    await page.keyboard.press("Escape");
    await page.locator("#size").selectOption("M");
    await page.getByRole("button", { name: "Apply" }).click();
    await page.getByText("8 styles").waitFor();
    await page.locator("#search").fill("missing");
    await page.getByRole("button", { name: "Apply" }).click();
    await page.getByText("Clear filters").waitFor();
    await page.goto(base + "/design");
    await page.getByText("Image unavailable").waitFor();
    await page.getByText("Everyday Tee").waitFor();
    let offline = true;
    await page.route("**/v1/**", async (route) => {
      if (offline) {
        await new Promise((r) => setTimeout(r, 700));
        await route.fulfill({ status: 503, json: {} });
      } else await route.continue();
    });
    await page.goto(base + "/shop", { waitUntil: "domcontentloaded" });
    await page.getByLabel("Loading collection").first().waitFor();
    await page.getByText("Retry store").waitFor();
    await page.getByText("Retry products").waitFor();
    offline = false;
    await page.getByText("Retry store").click();
    await page.getByText("Retry products").click();
    await page.getByText("Retry categories").click();
    await page.getByText("Everyday Tee").waitFor();
    await page.locator(".logo").filter({ hasText: "FORM" }).waitFor();
    assert.deepEqual(errors, []);
    console.log("Filters, preview, offline recovery and hydration passed");
  } finally {
    await browser.close();
  }
}
run();
