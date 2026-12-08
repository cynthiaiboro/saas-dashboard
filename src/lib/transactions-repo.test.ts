import { describe, expect, it } from "vitest";
import { buildTransactionsWhere } from "./transactions-repo";
import { parseTransactionsQuery } from "./transactions-query";

describe("buildTransactionsWhere", () => {
  it("returns an empty filter for the default query", () => {
    const query = parseTransactionsQuery(new URLSearchParams());
    expect(buildTransactionsWhere(query)).toEqual({});
  });

  it("filters by status", () => {
    const query = parseTransactionsQuery(new URLSearchParams({ status: "failed" }));
    expect(buildTransactionsWhere(query)).toEqual({ status: "failed" });
  });

  it("filters by date range", () => {
    const query = parseTransactionsQuery(
      new URLSearchParams({ from: "2026-01-01T00:00:00.000Z", to: "2026-02-01T00:00:00.000Z" })
    );
    const where = buildTransactionsWhere(query);
    expect(where.createdAt).toEqual({
      gte: new Date("2026-01-01T00:00:00.000Z"),
      lte: new Date("2026-02-01T00:00:00.000Z"),
    });
  });

  it("searches customer name/email case-insensitively", () => {
    const query = parseTransactionsQuery(new URLSearchParams({ q: "alice" }));
    expect(buildTransactionsWhere(query)).toEqual({
      customer: {
        OR: [
          { name: { contains: "alice", mode: "insensitive" } },
          { email: { contains: "alice", mode: "insensitive" } },
        ],
      },
    });
  });

  it("combines status, date range, and search", () => {
    const query = parseTransactionsQuery(
      new URLSearchParams({ status: "succeeded", from: "2026-01-01T00:00:00.000Z", q: "bob" })
    );
    const where = buildTransactionsWhere(query);
    expect(where.status).toBe("succeeded");
    expect(where.createdAt).toEqual({ gte: new Date("2026-01-01T00:00:00.000Z") });
    expect(where.customer).toBeDefined();
  });
});
