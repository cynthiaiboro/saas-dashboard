import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import type { Role } from "@/generated/prisma/enums";

export interface AuthorizedUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

export async function verifyCredentials(
  email: unknown,
  password: unknown
): Promise<AuthorizedUser | null> {
  if (typeof email !== "string" || typeof password !== "string") {
    return null;
  }

  const user = await db.user.findUnique({ where: { email } });
  if (!user) return null;

  const passwordValid = await bcrypt.compare(password, user.passwordHash);
  if (!passwordValid) return null;

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}
