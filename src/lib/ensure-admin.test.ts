import { describe, expect, it } from "vitest";
import { ensureAdmin, ForbiddenError } from "./ensure-admin";

describe("ensureAdmin", () => {
  it("allows the admin role", () => {
    expect(() => ensureAdmin("admin")).not.toThrow();
  });

  it("rejects the viewer role", () => {
    expect(() => ensureAdmin("viewer")).toThrow(ForbiddenError);
  });

  it("rejects an undefined role", () => {
    expect(() => ensureAdmin(undefined)).toThrow(ForbiddenError);
  });
});
