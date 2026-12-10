import type { TransactionStatus } from "@/generated/prisma/enums";

// Status is a good/bad state (succeeded/failed/...), so it wears the fixed
// status palette rather than an arbitrary categorical color.
export const STATUS_COLORS: Record<TransactionStatus, string> = {
  succeeded: "var(--status-good)",
  pending: "var(--status-warning)",
  refunded: "var(--status-serious)",
  failed: "var(--status-critical)",
};

// Display labels for each status. The underlying enum value stays "succeeded"
// (it's the DB value used in business logic, seeds, and filters), but users
// see "Completed" — this map is the one place that bridges the two. Always
// render status through this map, never the raw enum string.
export const STATUS_LABELS: Record<TransactionStatus, string> = {
  succeeded: "Completed",
  pending: "Pending",
  refunded: "Refunded",
  failed: "Failed",
};
