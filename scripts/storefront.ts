import assert from "node:assert/strict";
import { chromium } from "playwright";

async function run() {
  const browser = await chromium.launch({ channel: process.env.BROWSER_CHANNEL || "msedge" });
  const baseURL = "http://localhost:" + (process.env.WEB_PORT || 3001);
  const errors: string[] = [];
  try {
    const page = await browser.newPage({ baseURL, viewport: { width: 1440, height: 900 }, reducedMotion: "reduce" });
    page.setDefaultTimeout(30000);
    page.on("pageerror", (error) => errors.push(error.message));
    page.on("console", (msg) => {
      if (/hydration|did not match/i.test(msg.text())) errors.push(msg.text());
    });
    await page.route("**/v1/**", route => route.fulfill({ status: 503, json: {} }));
    async function visit(path: string) {
      const response = await page.goto(path, { timeout: 90000, waitUntil: "domcontentloaded" });
      assert.equal(response?.status(), 200, path);
      await page.locator("main h1").waitFor();
      await page.evaluate(() => document.fonts.ready);
      assert(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), path + " overflow");
      console.log(path, await page.title());
    }
    await visit("/");
    await page.locator(".hero img").evaluate((image: HTMLImageElement) => image.decode());
    await page.locator(".arrivals .product").first().waitFor();
    await page.screenshot({ path: ".next/store-desktop.jpg", quality: 85 });
    await page.getByRole("button", {name:"Retry products"}).waitFor();
    await page.getByLabel("Next campaign").click();
    await page.getByRole("heading", { name: "True Blue" }).waitFor();
    await page.getByLabel("Previous campaign").click();
    await page.getByRole("button", { name: "Shop the look" }).click();
    await page.getByRole("dialog").getByText("Sunday Rib Tee").waitFor();
    await page.keyboard.press("Escape");
    await page.locator(".cta").click();
    await page.waitForURL("**/shop");
    await page.locator(".catalogue .product").nth(8).waitFor();
    console.log("Shop loaded");
    await page.screenshot({ path: ".next/store-shop.jpg", quality: 85 });
    await page.locator("#category").selectOption("dresses");
    await page.getByRole("button", { name: "Apply" }).click();
    await page.getByText("3 styles").waitFor();
    await page.getByLabel("Sort styles on this page").selectOption("low");
    await page.waitForURL("**/shop?category=dresses&sort=low");
    await page.locator(".catalogue .product h3").first().filter({hasText: "Cove Mini Dress"}).waitFor();
    assert.equal(await page.locator(".catalogue .product h3").first().innerText(), "Cove Mini Dress");
    await page.getByRole("button", {name:"Save Tide Maxi Dress", exact:true}).click();
    await page.locator(".catalogue .save-style[aria-pressed=true]").waitFor();
    await page.getByRole("link", {name:"View Tide Maxi Dress", exact:true}).click();
    await page.waitForURL("**/products/preview-sky");
    console.log("Product loaded");
    await page.getByRole("button", { name: "XS · Sold out" }).waitFor();
    assert(await page.getByText("Add to bag").isDisabled());
    await page.getByRole("button", { name: "M", exact: true }).click();
    await page.locator(".product-image img").evaluate((image: HTMLImageElement) => image.decode());
    await page.screenshot({ path: ".next/store-detail.jpg", quality: 85 });
    await page.getByText("Add to bag").click();
    await page.getByLabel("Increase quantity").click();
    await page.getByText("₹7,980").first().waitFor();
    await page.getByRole("link", {name:"View full bag"}).click();
    await page.waitForURL("**/bag");
    await page.reload();
    await page.getByText("₹7,980").first().waitFor();
    await page.getByLabel("Decrease quantity").click();
    await page.getByText("₹3,990").first().waitFor();
    await page.getByLabel("Remove Tide Maxi Dress").click();
    await page.getByText("Your bag is empty").waitFor();
    await visit("/wishlist");
    await page.getByLabel("Preview Tide Maxi Dress").click();
    await page.getByRole("dialog").waitFor();
    await page.keyboard.press("Escape");
    await page.getByRole("link", { name: "Search", exact: true }).first().click();
    await page.getByRole("button", {name:"Retry products"}).waitFor();
    await page.locator("#search:visible").fill("tide");
    await page.locator("#search:visible").press("Enter");
    await page.locator(".results:visible").getByText("1 style", { exact: true }).waitFor();
    await page.reload();
    await page.locator(".results:visible").getByText("1 style", { exact: true }).waitFor();
    for (const width of [320, 360, 768, 1024]) {
      await page.setViewportSize({ width, height: 820 });
      await visit("/");
      await page.locator(".hero img").evaluate((image: HTMLImageElement) => image.decode());
      await page.screenshot({ path: ".next/store-" + width + ".jpg", quality: 85 });
      if (width === 360) {
        await page.getByRole("button", {name:"Retry products"}).waitFor();
        await page.getByLabel("Open menu").click();
        await page.getByRole("dialog").getByText("Dresses").click();
        await page.waitForURL("**/shop?category=dresses");
        await page.getByText("3 styles").waitFor();
      }
      for (const path of ["/shop", "/products/preview-sky", "/lookbook", "/our-story", "/bag", "/wishlist", "/search"]) {
        await visit(path);
      }
    }
    assert.deepEqual(errors, []);
    console.log("Storefront flow passed");
  } catch (error) {
    const current = browser.contexts()[0]?.pages()[0];
    if (current) console.log(current.url(), (await current.locator("body").innerText()).slice(0, 600));
    throw error;
  } finally {
    await browser.close();
  }
}

run();
