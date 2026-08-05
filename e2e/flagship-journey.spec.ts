import { expect, test } from "@playwright/test";

/**
 * Flagship demonstration journey — mock data only.
 * Must never call Fleet2/Traccar.
 */
test("flagship journey: command → KDA 245M → trip playback → vehicle", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Fleet Command/i);
  await expect(page.getByText("KDA 245M").first()).toBeVisible();

  await page.goto("/vehicles/v1");
  await expect(page).toHaveTitle(/KDA 245M/);
  await expect(page.getByText("Isuzu FRR 10T").first()).toBeVisible();
  await expect(page.getByText("Brian Otieno").first()).toBeVisible();

  await page.goto("/trips/t1");
  await expect(page).toHaveTitle(/Industrial Area Depot/);
  await expect(page.getByText(/playback/i).first()).toBeVisible();

  await page.goto("/vehicles/v1");
  await expect(page).toHaveTitle(/KDA 245M/);
});

test("invalid vehicle id shows not-found", async ({ page }) => {
  const response = await page.goto("/vehicles/does-not-exist");
  expect(response?.status()).toBe(404);
});
