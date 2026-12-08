"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ensureAdmin } from "@/lib/ensure-admin";

export async function refundTransaction(transactionId: string): Promise<void> {
  const session = await auth();
  ensureAdmin(session?.user?.role);

  const transaction = await db.transaction.findUniqueOrThrow({ where: { id: transactionId } });
  if (transaction.status !== "succeeded") {
    throw new Error("Only succeeded transactions can be refunded.");
  }

  await db.$transaction([
    db.transaction.update({ where: { id: transactionId }, data: { status: "refunded" } }),
    db.refund.create({
      data: {
        transactionId,
        amount: transaction.amount,
        reason: "requested_by_customer",
      },
    }),
  ]);
}
