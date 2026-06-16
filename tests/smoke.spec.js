import { test, expect } from "@playwright/test";

test("home page loads and auth pages are reachable", async ({ page }) => {
  await page.goto("/");
  await expect(page.getByText("AI Interview", { exact: false }).first()).toBeVisible();
  await page.getByRole("link", { name: /login/i }).click();
  await expect(page.getByRole("heading", { name: /login/i })).toBeVisible();
});

test("demo login opens dashboard", async ({ page }) => {
  await page.goto("/login");
  await page.getByRole("button", { name: /login/i }).click();
  await expect(page).toHaveURL(/dashboard/);
  await expect(page.getByText(/interview performance/i)).toBeVisible();
});
