import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";

const { authMock } = vi.hoisted(() => ({ authMock: vi.fn() }));
vi.mock("@/lib/auth", () => ({ auth: authMock }));

import { Header } from "./header";

describe("Header", () => {
  it("shows the logged-in user's email and role", async () => {
    authMock.mockResolvedValueOnce({ user: { email: "admin@demo.com", role: "admin" } });
    const ui = await Header();
    render(ui!);
    expect(screen.getByText(/admin@demo\.com/)).toBeInTheDocument();
    expect(screen.getByText(/admin/)).toBeInTheDocument();
  });

  it("renders nothing when there is no session", async () => {
    authMock.mockResolvedValueOnce(null);
    const ui = await Header();
    expect(ui).toBeNull();
  });
});
