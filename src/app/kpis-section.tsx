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
import { STATUS_COLORS, STATUS_LABELS } from "@/lib/status-colors";
import type { TransactionStatus } from "@/generated/prisma/enums";
import { cardClassName } from "./ui-classes";
import type { KpisResult } from "@/lib/kpis";

const chartTooltipStyle = {
  fontSize: 12,
  backgroundColor: "var(--surface)",
  borderColor: "var(--border-strong)",
  color: "var(--foreground)",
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
    <div className={cardClassName}>
      <p className="text-sm font-medium text-[color:var(--muted-foreground)]">{label}</p>
      {isLoading ? (
        <div className="mt-3 h-9 w-28 animate-pulse rounded-lg bg-[color:var(--background)]" />
      ) : (
        <p className="mt-1 text-3xl font-extrabold tracking-tight">{value}</p>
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
          label="Volume (completed)"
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
        <div className={cardClassName}>
          <h2 className="mb-4 text-sm font-semibold">Volume over time</h2>
          {!isLoading && data?.totalCount === 0 ? (
            <p className="flex h-[220px] items-center justify-center text-sm text-[color:var(--muted-foreground)]">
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
                contentStyle={chartTooltipStyle}
              />
              <Area
                type="monotone"
                dataKey="amount"
                stroke="var(--chart-series-1)"
                strokeWidth={1.5}
                fill="var(--chart-series-1)"
                fillOpacity={0.06}
              />
            </AreaChart>
          </ResponsiveContainer>
          )}
        </div>

        <div className={cardClassName}>
          <h2 className="mb-4 text-sm font-semibold">Status breakdown</h2>
          {!isLoading && data?.totalCount === 0 ? (
            <p className="flex h-[220px] items-center justify-center text-sm text-[color:var(--muted-foreground)]">
              No transactions in this range.
            </p>
          ) : (
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={data?.statusBreakdown ?? []} margin={{ top: 20 }}>
              <CartesianGrid vertical={false} stroke="var(--chart-grid)" />
              <XAxis
                dataKey="status"
                tickFormatter={(value: TransactionStatus) => STATUS_LABELS[value]}
                tick={{ fill: "var(--chart-muted)", fontSize: 12 }}
                axisLine={{ stroke: "var(--chart-grid)" }}
                tickLine={false}
              />
              <YAxis hide />
              <Tooltip
                labelFormatter={(value) => STATUS_LABELS[value as TransactionStatus]}
                contentStyle={chartTooltipStyle}
                cursor={{ fill: "var(--chart-grid)", opacity: 0.5 }}
              />
              <Bar dataKey="count" radius={[4, 4, 0, 0]} maxBarSize={48}>
                <LabelList
                  dataKey="count"
                  position="top"
                  style={{ fill: "var(--chart-text-secondary)", fontSize: 12 }}
                />
                {(data?.statusBreakdown ?? []).map((entry) => (
                  <Cell
                    key={entry.status}
                    fill={STATUS_COLORS[entry.status]}
                    fillOpacity={0.78}
                    stroke={STATUS_COLORS[entry.status]}
                    strokeWidth={1}
                  />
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
