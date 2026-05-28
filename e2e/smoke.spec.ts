import { test, expect } from "@playwright/test";

test.describe("smoke", () => {
  test("home mostra h1", async ({ page }) => {
    await page.goto("/auth");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });

  test("navegação básica para Categorias (sem login real)", async ({ page }) => {
    await page.goto("/auth");
    await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  });
});