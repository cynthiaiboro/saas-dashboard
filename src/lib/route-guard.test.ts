import { describe, expect, it } from "vitest";
import { resolveRedirect } from "./route-guard";

describe("resolveRedirect", () => {
  it("sends unauthenticated requests to /login", () => {
    expect(
      resolveRedirect({ isLoggedIn: false, role: undefined, pathname: "/dashboard" })
    ).toBe("/login");
  });

  it("allows unauthenticated requests through the public landing page", () => {
    expect(
      resolveRedirect({ isLoggedIn: false, role: undefined, pathname: "/" })
    ).toBeNull();
  });

  it("blocks viewers from /settings/users", () => {
    expect(
      resolveRedirect({
        isLoggedIn: true,
        role: "viewer",
        pathname: "/settings/users",
      })
    ).toBe("/dashboard");
  });

  it("allows admins into /settings/users", () => {
    expect(
      resolveRedirect({
        isLoggedIn: true,
        role: "admin",
        pathname: "/settings/users",
      })
    ).toBeNull();
  });

  it("allows any logged-in role on non-admin routes", () => {
    expect(
      resolveRedirect({ isLoggedIn: true, role: "viewer", pathname: "/" })
    ).toBeNull();
  });
});
