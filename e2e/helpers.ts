import type { Page } from "@playwright/test";

export const ADMIN = { email: "admin@demo.com", password: "demo1234" };
export const VIEWER = { email: "viewer@demo.com", password: "demo1234" };

export async function login(
  page: Page,
  credentials: { email: string; password: string }
): Promise<void> {
  await page.goto("/login");
  await page.getByLabel("Email").fill(credentials.email);
  await page.getByLabel("Password").fill(credentials.password);
  await page.getByRole("button", { name: "Sign in" }).click();
  await page.waitForURL("/");
}
