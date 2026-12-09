import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { checkRateLimit, resetRateLimit } from "@/lib/rate-limit";
import type { Role } from "@/generated/prisma/enums";

export interface AuthorizedUser {
  id: string;
  email: string;
  name: string;
  role: Role;
}

const LOGIN_RATE_LIMIT = { max: 5, windowMs: 5 * 60 * 1000 };

export async function verifyCredentials(
  email: unknown,
  password: unknown
): Promise<AuthorizedUser | null> {
  if (typeof email !== "string" || typeof password !== "string") {
    return null;
  }

  const { allowed } = checkRateLimit(email, LOGIN_RATE_LIMIT);
  if (!allowed) return null;

  const user = await db.user.findUnique({ where: { email } });
  if (!user) return null;

  const passwordValid = await bcrypt.compare(password, user.passwordHash);
  if (!passwordValid) return null;

  resetRateLimit(email);

  return {
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  };
}
