import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", () => ({
  auth: vi.fn().mockResolvedValue({
    user: { email: "admin@demo.com", role: "admin" },
  }),
}));

vi.mock("../transactions-table", () => ({
  TransactionsTable: ({ isAdmin }: { isAdmin: boolean }) => (
    <div data-testid="transactions-table">isAdmin: {String(isAdmin)}</div>
  ),
}));

vi.mock("../kpis-section", () => ({
  KpisSection: () => <div data-testid="kpis-section" />,
}));

import DashboardPage from "./page";

describe("DashboardPage", () => {
  it("renders the transactions table with the admin flag from the session", async () => {
    const ui = await DashboardPage();
    render(ui);
    expect(screen.getByText("Transactions")).toBeInTheDocument();
    expect(screen.getByTestId("transactions-table")).toHaveTextContent("isAdmin: true");
  });
});
