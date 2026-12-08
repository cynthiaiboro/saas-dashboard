import { faker } from "@faker-js/faker";
import { beforeEach, describe, expect, it } from "vitest";
import {
  buildCustomersData,
  buildRefundsData,
  buildTransactionsData,
  pickTransactionStatus,
} from "./demo-data";

beforeEach(() => {
  faker.seed(42);
});

describe("buildCustomersData", () => {
  it("builds the requested number of customers with name and email", () => {
    const customers = buildCustomersData(5);
    expect(customers).toHaveLength(5);
    for (const customer of customers) {
      expect(customer.name.length).toBeGreaterThan(0);
      expect(customer.email).toContain("@");
    }
  });
});

describe("pickTransactionStatus", () => {
  it("only ever returns a valid TransactionStatus", () => {
    const validStatuses = ["succeeded", "pending", "failed", "refunded"];
    for (let i = 0; i < 100; i++) {
      expect(validStatuses).toContain(pickTransactionStatus());
    }
  });

  it("skews toward 'succeeded' as the dominant status", () => {
    const counts = { succeeded: 0, pending: 0, failed: 0, refunded: 0 };
    for (let i = 0; i < 1000; i++) {
      counts[pickTransactionStatus()] += 1;
    }
    expect(counts.succeeded).toBeGreaterThan(counts.pending);
    expect(counts.succeeded).toBeGreaterThan(counts.failed);
    expect(counts.succeeded).toBeGreaterThan(counts.refunded);
  });
});

describe("buildTransactionsData", () => {
  it("only assigns customer ids from the provided list", () => {
    const customerIds = ["c1", "c2", "c3"];
    const transactions = buildTransactionsData(customerIds, 50);
    expect(transactions).toHaveLength(50);
    for (const t of transactions) {
      expect(customerIds).toContain(t.customerId);
      expect(t.amount).toBeGreaterThanOrEqual(500);
    }
  });
});

describe("buildRefundsData", () => {
  it("only creates refunds for refunded transactions", () => {
    const transactions = [
      { id: "t1", amount: 100, status: "succeeded" as const, createdAt: new Date() },
      { id: "t2", amount: 200, status: "refunded" as const, createdAt: new Date() },
      { id: "t3", amount: 300, status: "pending" as const, createdAt: new Date() },
    ];
    const refunds = buildRefundsData(transactions);
    expect(refunds).toHaveLength(1);
    expect(refunds[0].transactionId).toBe("t2");
    expect(refunds[0].amount).toBe(200);
  });

  it("returns an empty array when nothing was refunded", () => {
    const transactions = [
      { id: "t1", amount: 100, status: "succeeded" as const, createdAt: new Date() },
    ];
    expect(buildRefundsData(transactions)).toEqual([]);
  });
});
