import type { PrismaClient, Prisma } from "@/generated/prisma/client";
import type { TransactionStatus } from "@/generated/prisma/enums";
import type { TransactionsQuery } from "@/lib/transactions-query";

export function buildTransactionsWhere(query: TransactionsQuery): Prisma.TransactionWhereInput {
  const where: Prisma.TransactionWhereInput = {};

  if (query.status) {
    where.status = query.status;
  }

  if (query.from || query.to) {
    where.createdAt = {
      ...(query.from && { gte: query.from }),
      ...(query.to && { lte: query.to }),
    };
  }

  if (query.q) {
    where.customer = {
      OR: [
        { name: { contains: query.q, mode: "insensitive" } },
        { email: { contains: query.q, mode: "insensitive" } },
      ],
    };
  }

  return where;
}

export interface TransactionRow {
  id: string;
  createdAt: Date;
  amount: number;
  currency: string;
  status: TransactionStatus;
  customerName: string;
  customerEmail: string;
}

export interface TransactionsPage {
  rows: TransactionRow[];
  total: number;
}

export async function fetchTransactionsPage(
  db: PrismaClient,
  query: TransactionsQuery
): Promise<TransactionsPage> {
  const where = buildTransactionsWhere(query);

  const [transactions, total] = await Promise.all([
    db.transaction.findMany({
      where,
      include: { customer: true },
      orderBy: { [query.sortBy]: query.sortDir },
      skip: (query.page - 1) * query.pageSize,
      take: query.pageSize,
    }),
    db.transaction.count({ where }),
  ]);

  return {
    rows: transactions.map((t) => ({
      id: t.id,
      createdAt: t.createdAt,
      amount: t.amount,
      currency: t.currency,
      status: t.status,
      customerName: t.customer.name,
      customerEmail: t.customer.email,
    })),
    total,
  };
}
