"use server";

import { revalidatePath } from "next/cache";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ensureAdmin } from "@/lib/ensure-admin";
import { clearTransactionData, seedTransactionData, type SeedTransactionDataResult } from "@/lib/demo-data";
import { profileSchema, type ProfileInput } from "@/lib/profile-schema";

export async function resetDemoData(): Promise<SeedTransactionDataResult> {
  const session = await auth();
  ensureAdmin(session?.user?.role);

  await clearTransactionData(db);
  return seedTransactionData(db);
}

export interface UpdateProfileResult {
  ok: boolean;
  error?: string;
}

export async function updateProfile(input: ProfileInput): Promise<UpdateProfileResult> {
  const session = await auth();
  const userId = session?.user?.id;
  if (!userId) {
    return { ok: false, error: "Not signed in." };
  }

  const parsed = profileSchema.safeParse(input);
  if (!parsed.success) {
    return { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid input." };
  }

  await db.user.update({ where: { id: userId }, data: parsed.data });

  revalidatePath("/settings");
  return { ok: true };
}
