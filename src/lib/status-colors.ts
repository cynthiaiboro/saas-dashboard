import type { TransactionStatus } from "@/generated/prisma/enums";

// Status is a good/bad state (succeeded/failed/...), so it wears the fixed
// status palette rather than an arbitrary categorical color.
export const STATUS_COLORS: Record<TransactionStatus, string> = {
  succeeded: "var(--status-good)",
  pending: "var(--status-warning)",
  refunded: "var(--status-serious)",
  failed: "var(--status-critical)",
};
