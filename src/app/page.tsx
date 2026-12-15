import Link from "next/link";
import { cardClassName, buttonPrimaryClassName } from "./ui-classes";

const features: { title: string; description: string }[] = [
  {
    title: "Real-time KPIs",
    description:
      "Volume, refund rate, and status breakdown update the moment a transaction lands.",
  },
  {
    title: "Role-based access",
    description:
      "Admins can refund and reset demo data; viewers get a read-only view of the same data.",
  },
  {
    title: "Searchable transactions",
    description:
      "Filter by status and date range, sort any column, and export a receipt per row.",
  },
];

export default function LandingPage(): React.JSX.Element {
  return (
    <div className="flex flex-1 flex-col">
      <nav className="flex items-center justify-between px-6 py-5 sm:px-10">
        <span className="text-lg font-extrabold tracking-tight">saas-dashboard</span>
        <Link href="/login" className={`${buttonPrimaryClassName} !px-5 !py-2 text-xs`}>
          Log in
        </Link>
      </nav>

      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-16 px-6 py-10 sm:px-10 sm:py-16">
        <div className="flex max-w-2xl flex-col gap-5">
          <h1 className="text-5xl font-extrabold leading-[1.05] tracking-tight">
            Payments ops, in one clear view.
          </h1>
          <p className="text-base text-[color:var(--muted-foreground)]">
            A fintech-style dashboard for tracking transactions, refunds, and KPIs —
            built as a portfolio project with admin and viewer roles.
          </p>
          <div>
            <Link href="/login" className={`${buttonPrimaryClassName} mt-2`}>
              Log in to the dashboard
            </Link>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-5 sm:grid-cols-3">
          {features.map((feature) => (
            <div key={feature.title} className={cardClassName}>
              <h2 className="text-lg font-bold tracking-tight">{feature.title}</h2>
              <p className="mt-2 text-sm text-[color:var(--muted-foreground)]">
                {feature.description}
              </p>
            </div>
          ))}
        </div>

        <div className={`${cardClassName} border-[color:var(--accent)]/30`}>
          <p className="mb-4 text-sm font-medium text-[color:var(--muted-foreground)]">
            Volume over time
          </p>
          <svg viewBox="0 0 320 80" className="h-20 w-full" fill="none">
            <path
              d="M0 60 L20 45 L40 52 L60 30 L80 40 L100 20 L120 35 L140 15 L160 38 L180 25 L200 10 L220 33 L240 22 L260 44 L280 18 L300 28 L320 12"
              stroke="var(--accent)"
              strokeWidth="3"
              strokeLinecap="round"
              strokeLinejoin="round"
            />
          </svg>
          <div className="mt-5 flex items-center gap-4 text-xs text-[color:var(--muted-foreground)]">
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
