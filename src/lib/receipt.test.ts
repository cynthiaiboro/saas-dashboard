import { describe, expect, it } from "vitest";
import { buildReceiptHtml, receiptFileName } from "./receipt";
import type { TransactionRow } from "./transactions-repo";

const tx: TransactionRow = {
  id: "txn_123",
  createdAt: new Date("2026-01-15T10:30:00Z"),
  amount: 211753,
  currency: "usd",
  status: "succeeded",
  customerName: "Seth Von-Ruecker",
  customerEmail: "seth@example.com",
};

describe("receiptFileName", () => {
  it("builds an .html name from the transaction id", () => {
    expect(receiptFileName(tx)).toBe("receipt-txn_123.html");
  });
});

describe("buildReceiptHtml", () => {
  it("includes the formatted amount, customer, and display status label", () => {
    const html = buildReceiptHtml(tx);
    expect(html).toContain("$2,117.53");
    expect(html).toContain("Seth Von-Ruecker");
    expect(html).toContain("txn_123");
    // The DB status is "succeeded" but the receipt shows the display label.
    expect(html).toContain("Completed");
    expect(html).not.toContain(">succeeded<");
  });

  it("escapes HTML in customer-supplied fields", () => {
    const malicious: TransactionRow = {
      ...tx,
      customerName: "<script>alert(1)</script>",
    };
    const html = buildReceiptHtml(malicious);
    expect(html).not.toContain("<script>alert(1)</script>");
    expect(html).toContain("&lt;script&gt;");
  });
});
