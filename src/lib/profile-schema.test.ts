import { describe, expect, it } from "vitest";
import { profileSchema } from "./profile-schema";

describe("profileSchema", () => {
  it("accepts a valid name", () => {
    const result = profileSchema.safeParse({ name: "Ada Lovelace" });
    expect(result.success).toBe(true);
  });

  it("trims whitespace", () => {
    const result = profileSchema.safeParse({ name: "  Ada  " });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("Ada");
    }
  });

  it("rejects an empty name", () => {
    const result = profileSchema.safeParse({ name: "" });
    expect(result.success).toBe(false);
  });
});
