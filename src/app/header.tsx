import Link from "next/link";
import { auth } from "@/lib/auth";
import { Badge } from "@/components/ui/badge";
import { LogoutButton } from "./logout-button";

const navLinkClassName =
  "rounded-full px-4 py-2 text-[color:var(--muted-foreground)] transition-colors hover:bg-[color:var(--background)] hover:text-foreground";

export async function Header(): Promise<React.JSX.Element | null> {
  const session = await auth();
  if (!session?.user) return null;

  return (
    <header className="flex items-center justify-between border-b border-[color:var(--border)] bg-[color:var(--surface)] px-6 py-5 sm:px-10">
      <nav className="flex items-center gap-1 text-sm">
        <Link
          href="/dashboard"
          className="mr-6 text-lg font-extrabold tracking-tight hover:opacity-70"
        >
          saas-dashboard
        </Link>
        <Link href="/dashboard" className={navLinkClassName}>
          Transactions
        </Link>
        <Link href="/settings" className={navLinkClassName}>
          Settings
        </Link>
      </nav>
      <div className="flex items-center gap-3 text-sm">
        <span className="text-[color:var(--muted-foreground)]">{session.user.email}</span>
        <Badge variant={session.user.role === "admin" ? "accent" : "neutral"}>
          {session.user.role === "admin" ? "Admin" : "Viewer"}
        </Badge>
        <LogoutButton />
      </div>
    </header>
  );
}
