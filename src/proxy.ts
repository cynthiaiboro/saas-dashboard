import NextAuth from "next-auth";
import { NextResponse } from "next/server";
import { authConfig } from "@/lib/auth.config";
import { resolveRedirect } from "@/lib/route-guard";

const { auth } = NextAuth(authConfig);

export default auth((req) => {
  const redirectPath = resolveRedirect({
    isLoggedIn: !!req.auth,
    role: req.auth?.user?.role,
    pathname: req.nextUrl.pathname,
  });

  if (redirectPath) {
    return NextResponse.redirect(new URL(redirectPath, req.nextUrl));
  }
});

export const config = {
  matcher: ["/((?!api/auth|_next/static|_next/image|favicon.ico|login).*)"],
};
