"use server";

import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ensureAdmin } from "@/lib/ensure-admin";
import { clearTransactionData, seedTransactionData, type SeedTransactionDataResult } from "@/lib/demo-data";

export async function resetDemoData(): Promise<SeedTransactionDataResult> {
  const session = await auth();
  ensureAdmin(session?.user?.role);

  await clearTransactionData(db);
  return seedTransactionData(db);
}
