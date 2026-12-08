import { describe, expect, it } from "vitest";
import { computeKpis } from "./kpis";

describe("computeKpis", () => {
  it("returns zeroed results for no transactions", () => {
    const result = computeKpis([]);
    expect(result.totalCount).toBe(0);
    expect(result.volume).toBe(0);
    expect(result.successRate).toBe(0);
    expect(result.refundRate).toBe(0);
    expect(result.volumeOverTime).toEqual([]);
    expect(result.statusBreakdown).toEqual([
      { status: "succeeded", count: 0 },
      { status: "pending", count: 0 },
      { status: "failed", count: 0 },
      { status: "refunded", count: 0 },
    ]);
  });

  it("sums volume only from succeeded transactions", () => {
    const result = computeKpis([
      { amount: 100, status: "succeeded", createdAt: new Date("2026-01-01") },
      { amount: 200, status: "pending", createdAt: new Date("2026-01-01") },
      { amount: 300, status: "succeeded", createdAt: new Date("2026-01-02") },
    ]);
    expect(result.volume).toBe(400);
  });

  it("computes success and refund rates", () => {
    const result = computeKpis([
      { amount: 100, status: "succeeded", createdAt: new Date() },
      { amount: 100, status: "succeeded", createdAt: new Date() },
      { amount: 100, status: "refunded", createdAt: new Date() },
      { amount: 100, status: "failed", createdAt: new Date() },
    ]);
    expect(result.totalCount).toBe(4);
    expect(result.successRate).toBe(0.5);
    expect(result.refundRate).toBe(0.25);
  });

  it("groups succeeded volume by day, sorted ascending", () => {
    const result = computeKpis([
      { amount: 100, status: "succeeded", createdAt: new Date("2026-01-03T10:00:00Z") },
      { amount: 50, status: "succeeded", createdAt: new Date("2026-01-01T08:00:00Z") },
      { amount: 25, status: "succeeded", createdAt: new Date("2026-01-01T20:00:00Z") },
    ]);
    expect(result.volumeOverTime).toEqual([
      { date: "2026-01-01", amount: 75 },
      { date: "2026-01-03", amount: 100 },
    ]);
  });

  it("counts every status, including zero-count ones", () => {
    const result = computeKpis([
      { amount: 100, status: "succeeded", createdAt: new Date() },
      { amount: 100, status: "succeeded", createdAt: new Date() },
    ]);
    expect(result.statusBreakdown).toEqual([
      { status: "succeeded", count: 2 },
      { status: "pending", count: 0 },
      { status: "failed", count: 0 },
      { status: "refunded", count: 0 },
    ]);
  });
});
