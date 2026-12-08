import Link from "next/link";
import { auth } from "@/lib/auth";
import { LogoutButton } from "./logout-button";

export async function Header(): Promise<React.JSX.Element | null> {
  const session = await auth();
  if (!session?.user) return null;

  return (
    <header className="flex items-center justify-between border-b border-black/[.08] px-6 py-4 dark:border-white/[.145]">
      <nav className="flex items-center gap-6 text-sm">
        <span className="font-semibold">saas-dashboard</span>
        <Link href="/" className="text-zinc-600 hover:text-foreground dark:text-zinc-400">
          Transactions
        </Link>
        <Link href="/settings" className="text-zinc-600 hover:text-foreground dark:text-zinc-400">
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
