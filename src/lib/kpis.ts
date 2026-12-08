import type { PrismaClient } from "@/generated/prisma/client";
import { TRANSACTION_STATUSES } from "@/lib/transactions-query";
import type { TransactionStatus } from "@/generated/prisma/enums";

export interface KpiTransaction {
  amount: number;
  status: TransactionStatus;
  createdAt: Date;
}

export interface VolumePoint {
  date: string;
  amount: number;
}

export interface StatusCount {
  status: TransactionStatus;
  count: number;
}

export interface KpisResult {
  totalCount: number;
  volume: number;
  successRate: number;
  refundRate: number;
  volumeOverTime: VolumePoint[];
  statusBreakdown: StatusCount[];
}

function dateKey(date: Date): string {
  return date.toISOString().slice(0, 10);
}

export function computeKpis(transactions: KpiTransaction[]): KpisResult {
  const totalCount = transactions.length;

  const statusCounts = new Map<TransactionStatus, number>(
    TRANSACTION_STATUSES.map((status) => [status, 0])
  );
  const volumeByDate = new Map<string, number>();
  let volume = 0;

  for (const t of transactions) {
    statusCounts.set(t.status, (statusCounts.get(t.status) ?? 0) + 1);

    if (t.status === "succeeded") {
      volume += t.amount;
      const key = dateKey(t.createdAt);
      volumeByDate.set(key, (volumeByDate.get(key) ?? 0) + t.amount);
    }
  }

  const succeededCount = statusCounts.get("succeeded") ?? 0;
  const refundedCount = statusCounts.get("refunded") ?? 0;

  const volumeOverTime = Array.from(volumeByDate.entries())
    .map(([date, amount]) => ({ date, amount }))
    .sort((a, b) => a.date.localeCompare(b.date));

  const statusBreakdown = TRANSACTION_STATUSES.map((status) => ({
    status,
    count: statusCounts.get(status) ?? 0,
  }));

  return {
    totalCount,
    volume,
    successRate: totalCount === 0 ? 0 : succeededCount / totalCount,
    refundRate: totalCount === 0 ? 0 : refundedCount / totalCount,
    volumeOverTime,
    statusBreakdown,
  };
}

export interface KpisDateRange {
  from?: Date;
  to?: Date;
}

export async function fetchKpis(db: PrismaClient, range: KpisDateRange): Promise<KpisResult> {
  const transactions = await db.transaction.findMany({
    where: {
      ...(range.from || range.to
        ? {
            createdAt: {
              ...(range.from && { gte: range.from }),
              ...(range.to && { lte: range.to }),
            },
          }
        : {}),
    },
    select: { amount: true, status: true, createdAt: true },
  });

  return computeKpis(transactions);
}
