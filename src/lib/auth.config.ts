import type { NextAuthConfig } from "next-auth";

// Edge-safe config: no providers here (Credentials needs bcrypt + Prisma,
// which don't run in the Edge middleware runtime). Middleware only needs
// to read/verify the JWT session, not perform sign-in.
export const authConfig: NextAuthConfig = {
  session: { strategy: "jwt" },
  pages: { signIn: "/login" },
  providers: [],
  callbacks: {
    jwt({ token, user }) {
      if (user) {
        token.role = user.role;
      }
      return token;
    },
    session({ session, token }) {
      if (session.user) {
        // Default to the least-privileged role if the token is ever missing one.
        session.user.role = token.role ?? "viewer";
      }
      return session;
    },
  },
};
