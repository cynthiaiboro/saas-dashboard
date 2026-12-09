import { test, expect } from "@playwright/test";
import { login, ADMIN, VIEWER } from "./helpers";

test("admin can log in and sees their email/role in the header", async ({ page }) => {
  await login(page, ADMIN);
  await expect(page.getByText("admin@demo.com (admin)")).toBeVisible();
});

test("viewer can log in and sees their email/role in the header", async ({ page }) => {
  await login(page, VIEWER);
  await expect(page.getByText("viewer@demo.com (viewer)")).toBeVisible();
});

test("wrong password is rejected and stays on the login page", async ({ page }) => {
  await page.goto("/login");
  await page.getByLabel("Email").fill(ADMIN.email);
  await page.getByLabel("Password").fill("not-the-password");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page.getByText("Invalid email or password.")).toBeVisible();
  await expect(page).toHaveURL("/login");
});

test("logout returns to login and blocks access to the dashboard", async ({ page }) => {
  await login(page, ADMIN);
  await page.getByRole("button", { name: "Log out" }).click();
  await page.waitForURL("/login");

  await page.goto("/");
  await expect(page).toHaveURL("/login");
});
