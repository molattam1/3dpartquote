import { test, expect } from "@playwright/test";

test("home page loads in English", async ({ page }) => {
  const response = await page.goto("/en");
  expect(response?.ok()).toBeTruthy();
  await expect(page).toHaveURL(/\/en\/?$/);
});

test("home page loads in Arabic with RTL", async ({ page }) => {
  await page.goto("/ar");
  const dir = await page.locator("html").getAttribute("dir");
  expect(dir).toBe("rtl");
});

test("portal redirects unauthenticated users to signin", async ({ page }) => {
  await page.goto("/en/portal");
  await expect(page).toHaveURL(/\/signin/);
});
