"use client";

import { signOut } from "next-auth/react";
import { buttonSecondaryClassName } from "./ui-classes";

export function LogoutButton(): React.JSX.Element {
  return (
    <button
      type="button"
      onClick={() => signOut({ callbackUrl: "/login" })}
      className={`${buttonSecondaryClassName} !px-5 !py-2 text-xs`}
    >
      Log out
    </button>
  );
}
