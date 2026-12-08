import { describe, expect, it } from "vitest";
import { parseTransactionsQuery, toSearchParams } from "./transactions-query";

describe("parseTransactionsQuery", () => {
  it("fills in defaults for an empty query", () => {
    const query = parseTransactionsQuery(new URLSearchParams());
    expect(query).toEqual({
      page: 1,
      pageSize: 20,
      sortBy: "createdAt",
      sortDir: "desc",
      status: undefined,
      from: undefined,
      to: undefined,
      q: undefined,
    });
  });

  it("parses valid overrides", () => {
    const query = parseTransactionsQuery(
      new URLSearchParams({ page: "3", pageSize: "50", sortBy: "amount", sortDir: "asc", status: "failed", q: "alice" })
    );
    expect(query.page).toBe(3);
    expect(query.pageSize).toBe(50);
    expect(query.sortBy).toBe("amount");
    expect(query.sortDir).toBe("asc");
    expect(query.status).toBe("failed");
    expect(query.q).toBe("alice");
  });

  it("falls back to defaults on an invalid enum value", () => {
    const query = parseTransactionsQuery(new URLSearchParams({ status: "bogus" }));
    expect(query.status).toBeUndefined();
    expect(query.page).toBe(1);
  });

  it("falls back to defaults on a non-numeric page", () => {
    const query = parseTransactionsQuery(new URLSearchParams({ page: "not-a-number" }));
    expect(query.page).toBe(1);
  });
});

describe("toSearchParams", () => {
  it("omits values equal to the default", () => {
    const params = toSearchParams({ page: 1, pageSize: 20, sortBy: "createdAt", sortDir: "desc" });
    expect(params.toString()).toBe("");
  });

  it("includes only the overridden fields", () => {
    const params = toSearchParams({ page: 2, status: "succeeded", q: "bob" });
    expect(params.get("page")).toBe("2");
    expect(params.get("status")).toBe("succeeded");
    expect(params.get("q")).toBe("bob");
    expect(params.has("sortBy")).toBe(false);
  });

  it("round-trips through parseTransactionsQuery", () => {
    const original = parseTransactionsQuery(
      new URLSearchParams({ page: "4", status: "refunded", q: "carol" })
    );
    const roundTripped = parseTransactionsQuery(toSearchParams(original));
    expect(roundTripped).toEqual(original);
  });
});
