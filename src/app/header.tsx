import Link from "next/link";
import { auth } from "@/lib/auth";
import { LogoutButton } from "./logout-button";

const navLinkClassName =
  "rounded px-2 py-1 text-zinc-600 transition-colors hover:bg-black/[.04] hover:text-foreground dark:text-zinc-400 dark:hover:bg-white/[.08]";

export async function Header(): Promise<React.JSX.Element | null> {
  const session = await auth();
  if (!session?.user) return null;

  return (
    <header className="flex items-center justify-between border-b border-black/[.08] px-6 py-4 dark:border-white/[.145]">
      <nav className="flex items-center gap-2 text-sm">
        <Link href="/" className="mr-4 px-2 font-semibold hover:opacity-70">
          saas-dashboard
        </Link>
        <Link href="/" className={navLinkClassName}>
          Transactions
        </Link>
        <Link href="/settings" className={navLinkClassName}>
          Settings
        </Link>
      </nav>
      <div className="flex items-center gap-4 text-sm">
        <span className="text-zinc-600 dark:text-zinc-400">
          {session.user.email} ({session.user.role})
        </span>
        <LogoutButton />
      </div>
    </header>
  );
}
