import type { TransactionRow } from "@/lib/transactions-repo";
import { STATUS_LABELS } from "@/lib/status-colors";

function formatAmount(amount: number, currency: string): string {
  return (amount / 100).toLocaleString("en-US", {
    style: "currency",
    currency: currency.toUpperCase(),
  });
}

// Escape user-supplied strings before embedding them in the receipt markup —
// customer name/email come from the DB and must not inject HTML.
function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

export function receiptFileName(tx: TransactionRow): string {
  return `receipt-${tx.id}.html`;
}

// Build a self-contained, printable HTML receipt for a single transaction.
// Pure (no DOM, no fetch) so it can be unit tested; the caller turns the
// returned string into a Blob and downloads it.
export function buildReceiptHtml(tx: TransactionRow): string {
  const amount = formatAmount(tx.amount, tx.currency);
  const date = new Date(tx.createdAt).toLocaleString("en-US");
  const status = STATUS_LABELS[tx.status];

  return `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<title>Receipt ${escapeHtml(tx.id)}</title>
<style>
  body { font-family: ui-sans-serif, system-ui, sans-serif; color: #16150f; margin: 0; padding: 48px; }
  .receipt { max-width: 520px; margin: 0 auto; border: 1px solid #e1e0d9; border-radius: 16px; padding: 40px; }
  h1 { font-size: 20px; margin: 0 0 4px; }
  .muted { color: #6b6a60; font-size: 13px; }
  .amount { font-size: 32px; font-weight: 800; margin: 24px 0; }
  table { width: 100%; border-collapse: collapse; font-size: 14px; }
  td { padding: 10px 0; border-bottom: 1px solid #e1e0d9; }
  td:last-child { text-align: right; }
  tr:last-child td { border-bottom: 0; }
  .label { color: #6b6a60; }
  @media print { body { padding: 0; } .receipt { border: 0; } }
</style>
</head>
<body>
  <div class="receipt">
    <h1>Payment receipt</h1>
    <p class="muted">saas-dashboard</p>
    <div class="amount">${escapeHtml(amount)}</div>
    <table>
      <tr><td class="label">Transaction ID</td><td>${escapeHtml(tx.id)}</td></tr>
      <tr><td class="label">Date</td><td>${escapeHtml(date)}</td></tr>
      <tr><td class="label">Customer</td><td>${escapeHtml(tx.customerName)}</td></tr>
      <tr><td class="label">Email</td><td>${escapeHtml(tx.customerEmail)}</td></tr>
      <tr><td class="label">Status</td><td>${escapeHtml(status)}</td></tr>
    </table>
  </div>
</body>
</html>`;
}
