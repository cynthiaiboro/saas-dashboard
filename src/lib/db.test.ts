import { describe, expect, it } from "vitest";
import { db } from "./db";

describe("db", () => {
  it("connects to Neon and runs a query", async () => {
    const result = await db.$queryRaw<{ ok: number }[]>`SELECT 1 as ok`;
    expect(result[0].ok).toBe(1);
  });
});
