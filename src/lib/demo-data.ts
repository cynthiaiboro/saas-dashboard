import { faker } from "@faker-js/faker";
import bcrypt from "bcryptjs";
import type { PrismaClient } from "@/generated/prisma/client";
import { TransactionStatus } from "@/generated/prisma/enums";

const DEMO_PASSWORD = "demo1234";

export async function seedDemoUsers(db: PrismaClient): Promise<void> {
  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 10);

  await db.user.upsert({
    where: { email: "admin@demo.com" },
    update: {},
    create: { email: "admin@demo.com", name: "Demo Admin", role: "admin", passwordHash },
  });

  await db.user.upsert({
    where: { email: "viewer@demo.com" },
    update: {},
    create: { email: "viewer@demo.com", name: "Demo Viewer", role: "viewer", passwordHash },
  });
}

const STATUS_WEIGHTS: { status: TransactionStatus; weight: number }[] = [
  { status: "succeeded", weight: 70 },
  { status: "pending", weight: 10 },
  { status: "failed", weight: 10 },
  { status: "refunded", weight: 10 },
];

const REFUND_REASONS = ["duplicate", "fraudulent", "requested_by_customer"];

export function pickTransactionStatus(): TransactionStatus {
  return faker.helpers.weightedArrayElement(
    STATUS_WEIGHTS.map(({ status, weight }) => ({ value: status, weight }))
  );
}

export interface CustomerSeed {
  name: string;
  email: string;
}

export function buildCustomersData(count: number): CustomerSeed[] {
  return Array.from({ length: count }, () => ({
    name: faker.person.fullName(),
    email: faker.internet.email(),
  }));
}

export interface TransactionSeed {
  customerId: string;
  amount: number;
  status: TransactionStatus;
  createdAt: Date;
}

export function buildTransactionsData(
  customerIds: string[],
  count: number
): TransactionSeed[] {
  return Array.from({ length: count }, () => ({
    customerId: faker.helpers.arrayElement(customerIds),
    amount: faker.number.int({ min: 500, max: 250_000 }),
    status: pickTransactionStatus(),
    createdAt: faker.date.recent({ days: 180 }),
  }));
}

export interface CreatedTransaction {
  id: string;
  amount: number;
  status: TransactionStatus;
  createdAt: Date;
}

export interface RefundSeed {
  transactionId: string;
  amount: number;
  reason: string;
  createdAt: Date;
}

/** Only refunded transactions get a matching refund row. */
export function buildRefundsData(transactions: CreatedTransaction[]): RefundSeed[] {
  return transactions
    .filter((t) => t.status === "refunded")
    .map((t) => ({
      transactionId: t.id,
      amount: t.amount,
      reason: faker.helpers.arrayElement(REFUND_REASONS),
      createdAt: t.createdAt,
    }));
}

export interface SeedTransactionDataResult {
  customerCount: number;
  transactionCount: number;
  refundCount: number;
}

export async function clearTransactionData(db: PrismaClient): Promise<void> {
  await db.refund.deleteMany();
  await db.transaction.deleteMany();
  await db.customer.deleteMany();
}

export async function seedTransactionData(
  db: PrismaClient,
  { customerCount = 150, transactionCount = 2000 } = {}
): Promise<SeedTransactionDataResult> {
  const customers = await db.customer.createManyAndReturn({
    data: buildCustomersData(customerCount),
  });

  const transactions = await db.transaction.createManyAndReturn({
    data: buildTransactionsData(customers.map((c) => c.id), transactionCount),
  });

  const refunds = buildRefundsData(transactions);
  if (refunds.length > 0) {
    await db.refund.createMany({ data: refunds });
  }

  return {
    customerCount: customers.length,
    transactionCount: transactions.length,
    refundCount: refunds.length,
  };
}
