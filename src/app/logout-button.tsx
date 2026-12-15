"use client";

import { useState } from "react";
import { signOut } from "next-auth/react";
import { buttonSecondaryClassName } from "./ui-classes";

export function LogoutButton(): React.JSX.Element {
  const [isSigningOut, setIsSigningOut] = useState(false);

  return (
    <button
      type="button"
      disabled={isSigningOut}
      onClick={() => {
        setIsSigningOut(true);
        void signOut({ callbackUrl: "/login" });
      }}
      className={`${buttonSecondaryClassName} !px-5 !py-2 text-xs disabled:opacity-50`}
    >
      {isSigningOut ? "Logging out…" : "Log out"}
    </button>
  );
}
