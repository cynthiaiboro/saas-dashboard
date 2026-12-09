import { test, expect } from "@playwright/test";
import { login, ADMIN, VIEWER } from "./helpers";

test.describe("filtering, sorting, pagination", () => {
  test.beforeEach(async ({ page }) => {
    await login(page, ADMIN);
  });

  test("loads with rows", async ({ page }) => {
    await expect(page.locator("tbody tr").first()).toBeVisible();
  });

  test("status filter narrows the URL and the visible rows", async ({ page }) => {
    await page.getByLabel("Filter by status").selectOption("failed");
    await expect(page).toHaveURL(/status=failed/);
    await expect(page.locator("tbody").getByText("Succeeded")).toHaveCount(0);
    await expect(page.locator("tbody").getByText("Failed").first()).toBeVisible();
  });

  test("sorting by amount updates the URL and orders the rows", async ({ page }) => {
    await page.getByRole("button", { name: "Amount" }).click();
    await expect(page).toHaveURL(/sortBy=amount/);
    await expect(page).toHaveURL(/sortDir=asc/);

    const amounts = await page.locator("tbody tr td:nth-child(3)").allTextContents();
    const parsed = amounts.map((a) => Number(a.replace(/[^0-9.]/g, "")));
    const sorted = [...parsed].sort((a, b) => a - b);
    expect(parsed).toEqual(sorted);
  });

  test("pagination advances to page 2", async ({ page }) => {
    const firstPageFirstRow = await page.locator("tbody tr").first().innerText();
    await page.getByRole("button", { name: "Next", exact: true }).click();
    await expect(page).toHaveURL(/page=2/);
    await expect(page.getByText("Page 2 of")).toBeVisible();
    const secondPageFirstRow = await page.locator("tbody tr").first().innerText();
    expect(secondPageFirstRow).not.toBe(firstPageFirstRow);
  });
});

test.describe("refund permissions", () => {
  test("viewer sees no refund buttons", async ({ page }) => {
    await login(page, VIEWER);
    await expect(page.getByRole("button", { name: /^Refund transaction/ })).toHaveCount(0);
  });

  test("admin can refund a succeeded transaction", async ({ page }) => {
    await login(page, ADMIN);
    // Deliberately no status filter: refunding flips the row's status away
    // from "succeeded", so filtering by it would make the row disappear on
    // refetch before we can assert against it.
    const refundButton = page.getByRole("button", { name: /^Refund transaction/ }).first();
    await expect(refundButton).toBeVisible();
    // Identify the row by customer name (stable) rather than by the button
    // itself (which disappears once the refund succeeds).
    const ariaLabel = await refundButton.getAttribute("aria-label");
    expect(ariaLabel).not.toBeNull();
    const customerName = (ariaLabel ?? "").replace("Refund transaction for ", "");
    const row = page.locator("tbody tr", { hasText: customerName });

    await refundButton.click();
    await expect(row.getByText("Refunded")).toBeVisible();
    await expect(row.getByRole("button", { name: /^Refund transaction/ })).toHaveCount(0);
  });
});
