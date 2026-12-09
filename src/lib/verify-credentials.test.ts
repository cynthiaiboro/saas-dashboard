import { beforeEach, describe, expect, it, vi } from "vitest";

const { findUniqueMock, compareMock } = vi.hoisted(() => ({
  findUniqueMock: vi.fn(),
  compareMock: vi.fn(),
}));

vi.mock("@/lib/db", () => ({
  db: { user: { findUnique: findUniqueMock } },
}));

vi.mock("bcryptjs", () => ({
  default: { compare: compareMock },
}));

import { verifyCredentials } from "./verify-credentials";
import { __clearAllRateLimits } from "./rate-limit";

const demoUser = {
  id: "1",
  email: "admin@demo.com",
  name: "Demo Admin",
  role: "admin" as const,
  passwordHash: "hashed",
};

beforeEach(() => {
  __clearAllRateLimits();
});

describe("verifyCredentials", () => {
  it("rejects non-string credentials", async () => {
    expect(await verifyCredentials(undefined, "password")).toBeNull();
    expect(await verifyCredentials("email@example.com", undefined)).toBeNull();
  });

  it("rejects an unknown email", async () => {
    findUniqueMock.mockResolvedValueOnce(null);
    expect(await verifyCredentials("nobody@demo.com", "demo1234")).toBeNull();
  });

  it("rejects a wrong password", async () => {
    findUniqueMock.mockResolvedValueOnce(demoUser);
    compareMock.mockResolvedValueOnce(false);
    expect(await verifyCredentials("admin@demo.com", "wrong")).toBeNull();
  });

  it("returns the user on a correct password", async () => {
    findUniqueMock.mockResolvedValueOnce(demoUser);
    compareMock.mockResolvedValueOnce(true);
    const result = await verifyCredentials("admin@demo.com", "demo1234");
    expect(result).toEqual({
      id: "1",
      email: "admin@demo.com",
      name: "Demo Admin",
      role: "admin",
    });
  });

  it("blocks further attempts after 5 failures for the same email", async () => {
    findUniqueMock.mockResolvedValue(demoUser);
    compareMock.mockResolvedValue(false);

    for (let i = 0; i < 5; i++) {
      await verifyCredentials("admin@demo.com", "wrong");
    }
    // The 6th attempt should be rejected by the rate limiter before even
    // checking the password -- findUnique should not be called again.
    findUniqueMock.mockClear();
    expect(await verifyCredentials("admin@demo.com", "wrong")).toBeNull();
    expect(findUniqueMock).not.toHaveBeenCalled();
  });
});
