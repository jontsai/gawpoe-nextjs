import { test, expect } from "@playwright/test";
for (const width of [390, 1440]) {
  test(`search readiness ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 1000 });
    await page.goto("/");
    await expect(page.locator("h1")).toHaveText("Litigation and Appeals");
    const address = page.locator("footer address");
    await expect(address).toContainText("1 Embarcadero Center, Suite 1200");
    await address.scrollIntoViewIfNeeded();
    await expect(address).toBeVisible();
    await expect(address.locator("a").first()).toHaveCSS(
      "color",
      "rgb(255, 255, 255)",
    );
    expect(
      await page.evaluate(() =>
        [
          ...document.querySelectorAll("footer address, footer address a"),
        ].every(
          (element) => element.getBoundingClientRect().right <= innerWidth,
        ),
      ),
    ).toBe(true);
    await page.screenshot({
      path: `artifacts/search-footer-${width}.png`,
      fullPage: false,
    });
    const trial = page.locator('footer a[href="/trial-work/"]');
    await trial.click();
    await expect(page).toHaveURL(/\/trial-work\/$/);
    await expect(page.locator("h1")).toContainText("Trial");
    await page.goto("/randolph-gaw/");
    await expect(
      page.locator('main img[alt="Randolph Gaw"]').first(),
    ).toBeVisible();
    const data = JSON.parse(
      (await page
        .locator('script[type="application/ld+json"]')
        .textContent()) || "{}",
    );
    expect(data["@graph"][1].name).toBe("Randolph Gaw");
    await page.goto("/eb5-investors-v-cmb-export-oral-argument/");
    const article = JSON.parse(
      (await page
        .locator('script[type="application/ld+json"]')
        .textContent()) || "{}",
    )["@graph"][1];
    expect(article.datePublished).toBe("2026-12-10");
  });
}
