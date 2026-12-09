import type { NextAuthConfig } from "next-auth";

// Edge-safe config: no providers here (Credentials needs bcrypt + Prisma,
// which don't run in the Edge middleware runtime). Middleware only needs
// to read/verify the JWT session, not perform sign-in.
export const authConfig: NextAuthConfig = {
  // 2 hours: short enough that a demo session doesn't stay valid for days,
  // long enough not to interrupt a normal working session.
  session: { strategy: "jwt", maxAge: 2 * 60 * 60 },
  pages: { signIn: "/login" },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.id = user.id;
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        session.user.id = token.id ?? "";
        // Default to the least-privileged role if the token is ever missing one.
        session.user.role = token.role ?? "viewer";
      }
      return session;
    },
  },
};
