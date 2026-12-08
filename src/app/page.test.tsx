import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

vi.mock("@/lib/auth", () => ({
  auth: vi.fn().mockResolvedValue({
    user: { email: "admin@demo.com", role: "admin" },
  }),
}));

import Home from "./page";

describe("Home", () => {
  it("shows the logged-in user's email and role", async () => {
    const ui = await Home();
    render(ui);
    expect(screen.getByText(/admin@demo\.com/)).toBeInTheDocument();
    expect(screen.getByText(/admin/)).toBeInTheDocument();
  });
});
