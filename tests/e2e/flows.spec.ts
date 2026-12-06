import { test, expect } from "@playwright/test";

test.describe("Public pages", () => {
  test("landing page loads", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("h1")).toContainText("Gérez vos abonnements");
  });

  test("catalogue page loads", async ({ page }) => {
    await page.goto("/catalogue");
    await expect(page.locator("h1")).toContainText("Catalogue");
  });

  test("login page loads", async ({ page }) => {
    await page.goto("/login");
    await expect(page.locator("h1")).toContainText("Connexion");
  });

  test("register page loads", async ({ page }) => {
    await page.goto("/register");
    await expect(page.locator("h1")).toContainText("Créer un compte");
  });
});

test.describe("Client flow", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
    await page.fill('input[name="email"]', "client1@demo.com");
    await page.fill('input[name="password"]', "Client123!");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/app/dashboard");
  });

  test("client dashboard loads", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("Dashboard");
  });

  test("client can navigate to subscriptions", async ({ page }) => {
    await page.goto("/app/subscriptions");
    await expect(page.locator("h1, h2")).toContainText(/abonnements/i);
  });

  test("client can navigate to calendar", async ({ page }) => {
    await page.goto("/app/calendar");
    await expect(page.locator("text=Calendrier")).toBeVisible();
  });

  test("client can navigate to support", async ({ page }) => {
    await page.goto("/app/support");
    await expect(page.locator("text=Support")).toBeVisible();
  });
});

test.describe("Admin flow", () => {
  test.beforeEach(async ({ page }) => {
    await page.goto("/login");
    await page.fill('input[name="email"]', "admin@subtrack.app");
    await page.fill('input[name="password"]', "Admin123!");
    await page.click('button[type="submit"]');
    await page.waitForURL("**/admin/dashboard");
  });

  test("admin dashboard loads", async ({ page }) => {
    await expect(page.locator("h1")).toContainText("Vue d'ensemble");
  });

  test("admin can navigate to clients", async ({ page }) => {
    await page.goto("/admin/clients");
    await expect(page.locator("text=Clients")).toBeVisible();
  });

  test("admin can navigate to catalogue", async ({ page }) => {
    await page.goto("/admin/catalog/services");
    await expect(page.locator("text=Catalogue")).toBeVisible();
  });

  test("admin can navigate to tickets", async ({ page }) => {
    await page.goto("/admin/tickets");
    await expect(page.locator("text=Tickets")).toBeVisible();
  });
});
