"use client";

import { signOut } from "next-auth/react";

export function LogoutButton(): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
      className="rounded-full border border-black/[.08] px-5 py-2 transition-colors hover:bg-black/[.04] dark:border-white/[.145] dark:hover:bg-[#1a1a1a]"
    >
      Log out
    </button>
  );
}
