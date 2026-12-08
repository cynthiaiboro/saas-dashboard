import type { Role } from "@/generated/prisma/enums";

export class ForbiddenError extends Error {
  constructor() {
    super("Admin role required.");
  }
}

export function ensureAdmin(role: Role | undefined): void {
  if (role !== "admin") {
    throw new ForbiddenError();
  }
}
