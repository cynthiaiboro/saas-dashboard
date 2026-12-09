import { test, expect } from "@playwright/test";
import { login, ADMIN, VIEWER } from "./helpers";

test("unauthenticated visitors are redirected to login", async ({ page }) => {
  await page.goto("/");
  await expect(page).toHaveURL("/login");
});

test("admin can reach the admin-only users page", async ({ page }) => {
  await login(page, ADMIN);
  await page.goto("/settings/users");
  await expect(page.getByRole("heading", { name: "Users" })).toBeVisible();
  await expect(page.getByRole("cell", { name: "admin@demo.com" })).toBeVisible();
});

test("viewer is redirected away from the admin-only users page", async ({ page }) => {
  await login(page, VIEWER);
  await page.goto("/settings/users");
  await expect(page).toHaveURL("/");
});
