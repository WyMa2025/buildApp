import { test, expect } from "@playwright/test";

test.describe("KI-Rechnungsassistent E2E", () => {
  test("Startseite lädt", async ({ page }) => {
    await page.goto("/");
    await expect(page.getByRole("heading", { name: /KI-Rechnungsassistent/i })).toBeVisible();
  });

  test("Login-Seite ist erreichbar", async ({ page }) => {
    await page.goto("/login");
    await expect(page.getByRole("heading", { name: "Anmelden" })).toBeVisible();
  });

  test("Registrierungs-Seite ist erreichbar", async ({ page }) => {
    await page.goto("/register");
    await expect(page.getByRole("heading", { name: "Registrieren" })).toBeVisible();
  });

  test("Datenschutzseite ist erreichbar", async ({ page }) => {
    await page.goto("/datenschutz");
    await expect(page.getByRole("heading", { name: "Datenschutzhinweis" })).toBeVisible();
  });

  test("Geschützte Route leitet zu Login um", async ({ page }) => {
    await page.goto("/dashboard");
    await expect(page).toHaveURL(/\/login/);
  });
});
