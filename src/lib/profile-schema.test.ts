import { describe, expect, it } from "vitest";
import { profileSchema } from "./profile-schema";

describe("profileSchema", () => {
  it("accepts a valid name and email", () => {
    const result = profileSchema.safeParse({ name: "Ada Lovelace", email: "ada@example.com" });
    expect(result.success).toBe(true);
  });

  it("trims whitespace", () => {
    const result = profileSchema.safeParse({ name: "  Ada  ", email: "  ada@example.com  " });
    expect(result.success).toBe(true);
    if (result.success) {
      expect(result.data.name).toBe("Ada");
      expect(result.data.email).toBe("ada@example.com");
    }
  });

  it("rejects an empty name", () => {
    const result = profileSchema.safeParse({ name: "", email: "ada@example.com" });
    expect(result.success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const result = profileSchema.safeParse({ name: "Ada", email: "not-an-email" });
    expect(result.success).toBe(false);
  });
});
