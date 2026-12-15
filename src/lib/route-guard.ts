import type { Role } from "@/generated/prisma/enums";

export interface RouteGuardInput {
  isLoggedIn: boolean;
  role: Role | undefined;
  pathname: string;
}

/** Returns the path to redirect to, or null if the request is allowed through. */
export function resolveRedirect({ isLoggedIn, role, pathname }: RouteGuardInput): string | null {
  if (pathname === "/") {
    return null;
  }

  if (!isLoggedIn) {
    return "/login";
  }

  if (pathname.startsWith("/settings/users") && role !== "admin") {
    return "/dashboard";
  }

  return null;
}
