import Link from "next/link";
import { LoginForm } from "./login-form";

export default function LoginPage(): React.JSX.Element {
  return (
    <div className="grid flex-1 grid-cols-1 lg:grid-cols-2">
      <div className="flex flex-col items-center justify-center gap-10 px-6 py-16 sm:px-10">
        <div className="flex w-full max-w-sm flex-col gap-2">
          <Link href="/" className="mb-4 text-lg font-extrabold tracking-tight hover:opacity-70">
            saas-dashboard
          </Link>
          <h1 className="text-4xl font-extrabold tracking-tight">Sign in</h1>
          <p className="text-sm text-[color:var(--muted-foreground)]">
            Payments ops dashboard — demo accounts below.
          </p>
        </div>
        <LoginForm />
        <div className="w-full max-w-sm rounded-2xl border border-[color:var(--border)] p-5 text-sm">
          <p className="mb-2 font-semibold">Demo accounts</p>
          <p className="text-[color:var(--muted-foreground)]">
            Admin — <code>admin@demo.com</code> / <code>demo1234</code>
          </p>
          <p className="text-[color:var(--muted-foreground)]">
            Viewer — <code>viewer@demo.com</code> / <code>demo1234</code>
          </p>
        </div>
      </div>

      <div className="relative hidden overflow-hidden bg-[color:var(--accent)] lg:flex lg:flex-col lg:justify-between lg:p-14">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-white/10 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-32 -left-16 h-80 w-80 rounded-full bg-black/10 blur-3xl"
        />

        <h2 className="relative max-w-sm text-5xl font-extrabold leading-[1.05] tracking-tight text-white">
          Track payments with clarity.
        </h2>

        <div className="relative rounded-[var(--radius-card)] border border-white/15 bg-white/10 p-6 backdrop-blur-sm">
          <p className="mb-4 text-sm font-medium text-white/70">Volume over time</p>
          <svg viewBox="0 0 320 80" className="h-20 w-full" fill="none">
            <path
              d="M0 60 L20 45 L40 52 L60 30 L80 40 L100 20 L120 35 L140 15 L160 38 L180 25 L200 10 L220 33 L240 22 L260 44 L280 18 L300 28 L320 12"
              stroke="white"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div className="mt-5 flex items-center gap-4 text-xs text-white/80">
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[color:var(--status-good)]" />
              Completed
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[color:var(--status-warning)]" />
              Pending
            </span>
            <span className="flex items-center gap-1.5">
              <span className="h-2 w-2 rounded-full bg-[color:var(--status-serious)]" />
              Refunded
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}
