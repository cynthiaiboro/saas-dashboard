"use client";

import { useSearchParams } from "next/navigation";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { parseTransactionsQuery, toSearchParams } from "@/lib/transactions-query";
import type { KpisResult, StatusCount } from "@/lib/kpis";

const STATUS_COLORS: Record<StatusCount["status"], string> = {
  succeeded: "var(--status-good)",
  pending: "var(--status-warning)",
  refunded: "var(--status-serious)",
  failed: "var(--status-critical)",
};

async function fetchKpis(from?: Date, to?: Date): Promise<KpisResult> {
  const params = toSearchParams({ from, to });
  const res = await fetch(`/api/kpis?${params.toString()}`);
  if (!res.ok) throw new Error("Failed to load KPIs");
  return res.json();
}

function formatCurrency(amountInCents: number): string {
  return (amountInCents / 100).toLocaleString(undefined, {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  });
}

function formatPercent(ratio: number): string {
  return ratio.toLocaleString(undefined, { style: "percent", maximumFractionDigits: 1 });
}

function StatTile({
  label,
  value,
  isLoading,
}: {
  label: string;
  value: string;
  isLoading: boolean;
}): React.JSX.Element {
  return (
    <div className="rounded border border-black/[.08] p-4 dark:border-white/[.145]">
      <p className="text-sm text-[color:var(--chart-text-secondary)]">{label}</p>
      {isLoading ? (
        <div className="mt-2 h-7 w-24 animate-pulse rounded bg-black/[.08] dark:bg-white/[.1]" />
      ) : (
        <p className="mt-1 text-2xl font-semibold">{value}</p>
      )}
    </div>
  );
}

export function KpisSection(): React.JSX.Element {
  const searchParams = useSearchParams();
  const { from, to } = parseTransactionsQuery(searchParams);

  const { data, isLoading } = useQuery({
    queryKey: ["kpis", from, to],
    queryFn: () => fetchKpis(from, to),
    placeholderData: keepPreviousData,
  });

  return (
    <div className="mb-8 flex flex-col gap-6">
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
        <StatTile
          label="Volume (succeeded)"
          value={data ? formatCurrency(data.volume) : "—"}
          isLoading={isLoading}
        />
        <StatTile
          label="Success rate"
          value={data ? formatPercent(data.successRate) : "—"}
          isLoading={isLoading}
        />
        <StatTile
          label="Refund rate"
          value={data ? formatPercent(data.refundRate) : "—"}
          isLoading={isLoading}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 lg:grid-cols-2">
        <div className="rounded border border-black/[.08] p-4 dark:border-white/[.145]">
          <h2 className="mb-2 text-sm font-medium">Volume over time</h2>
          {!isLoading && data?.totalCount === 0 ? (
            <p className="flex h-[220px] items-center justify-center text-sm text-zinc-500">
              No transactions in this range.
            </p>
          ) : (
          <ResponsiveContainer width="100%" height={220}>
            <AreaChart data={data?.volumeOverTime ?? []}>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis
                dataKey="date"
                tick={{ fill: "var(--chart-muted)", fontSize: 12 }}
                axisLine={{ stroke: "var(--chart-grid)" }}
                tickLine={false}
              />
              <YAxis
                tick={{ fill: "var(--chart-muted)", fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                tickFormatter={(value: number) => formatCurrency(value)}
                width={70}
              />
              <Tooltip
                formatter={(value) => formatCurrency(Number(value))}
                contentStyle={{ fontSize: 12 }}
              />
              <Area
                type="monotone"
                dataKey="amount"
                stroke="var(--chart-series-1)"
                strokeWidth={2}
                fill="var(--chart-series-1)"
                fillOpacity={0.1}
              />
            </AreaChart>
          </ResponsiveContainer>
          )}
        </div>

        <div className="rounded border border-black/[.08] p-4 dark:border-white/[.145]">
          <h2 className="mb-2 text-sm font-medium">Status breakdown</h2>
          {!isLoading && data?.totalCount === 0 ? (
            <p className="flex h-[220px] items-center justify-center text-sm text-zinc-500">
              No transactions in this range.
            </p>
          ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data?.statusBreakdown ?? []} margin={{ top: 20 }}>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis
                dataKey="status"
                tick={{ fill: "var(--chart-muted)", fontSize: 12 }}
                axisLine={{ stroke: "var(--chart-grid)" }}
                tickLine={false}
              />
              <YAxis hide />
              <Tooltip contentStyle={{ fontSize: 12 }} />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={48}>
                <LabelList
                  dataKey="count"
                  position="top"
                  style={{ fill: "var(--chart-text-secondary)", fontSize: 12 }}
                />
                {(data?.statusBreakdown ?? []).map((entry) => (
                  <Cell key={entry.status} fill={STATUS_COLORS[entry.status]} />
                ))}
              </Bar>
            </BarChart>
          </ResponsiveContainer>
          )}
        </div>
      </div>
    </div>
  );
}
