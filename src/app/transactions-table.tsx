"use client";

import { useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { keepPreviousData, useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  createColumnHelper,
  flexRender,
  getCoreRowModel,
  useReactTable,
} from "@tanstack/react-table";
import {
  parseTransactionsQuery,
  toSearchParams,
  TRANSACTION_STATUSES,
  type TransactionsQuery,
} from "@/lib/transactions-query";
import type { TransactionRow, TransactionsPage } from "@/lib/transactions-repo";
import { STATUS_COLORS } from "@/lib/status-colors";
import { refundTransaction } from "./refund-transaction-action";

const columnHelper = createColumnHelper<TransactionRow>();

function formatAmount(amount: number, currency: string): string {
  return (amount / 100).toLocaleString(undefined, {
    style: "currency",
    currency: currency.toUpperCase(),
  });
}

async function fetchTransactions(query: TransactionsQuery): Promise<TransactionsPage> {
  const res = await fetch(`/api/transactions?${toSearchParams(query).toString()}`);
  if (!res.ok) throw new Error("Failed to load transactions");
  return res.json();
}

export function TransactionsTable({ isAdmin }: { isAdmin: boolean }): React.JSX.Element {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const query = parseTransactionsQuery(searchParams);
  const queryClient = useQueryClient();

  const [searchInput, setSearchInput] = useState(query.q ?? "");

  useEffect(() => {
    setSearchInput(query.q ?? "");
  }, [query.q]);

  useEffect(() => {
    const timeout = setTimeout(() => {
      if (searchInput !== (query.q ?? "")) {
        updateQuery({ q: searchInput || undefined });
      }
    }, 400);
    return () => clearTimeout(timeout);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [searchInput]);

  function updateQuery(partial: Partial<TransactionsQuery>, options: { resetPage?: boolean } = {}): void {
    const { resetPage = true } = options;
    const next: Partial<TransactionsQuery> = { ...query, ...partial };
    if (resetPage && !("page" in partial)) {
      next.page = 1;
    }
    const params = toSearchParams(next);
    router.replace(params.toString() ? `${pathname}?${params}` : pathname, { scroll: false });
  }

  const { data, isLoading, isFetching, isError } = useQuery({
    queryKey: ["transactions", query],
    queryFn: () => fetchTransactions(query),
    placeholderData: keepPreviousData,
  });

  const refundMutation = useMutation({
    mutationFn: refundTransaction,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["transactions"] });
    },
  });

  const columns = [
    columnHelper.accessor("createdAt", {
      header: "Date",
      cell: (info) => new Date(info.getValue()).toLocaleDateString(),
    }),
    columnHelper.accessor("customerName", {
      header: "Customer",
      cell: (info) => (
        <div>
          <div>{info.getValue()}</div>
          <div className="text-xs text-zinc-500">{info.row.original.customerEmail}</div>
        </div>
      ),
    }),
    columnHelper.accessor("amount", {
      header: "Amount",
      cell: (info) => formatAmount(info.getValue(), info.row.original.currency),
    }),
    columnHelper.accessor("status", {
      header: "Status",
      cell: (info) => {
        const status = info.getValue();
        return (
          <span className="inline-flex items-center gap-1.5 capitalize">
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: STATUS_COLORS[status] }}
              aria-hidden="true"
            />
            {status}
          </span>
        );
      },
    }),
    ...(isAdmin
      ? [
          columnHelper.display({
            id: "actions",
            header: "",
            cell: (info) => {
              const row = info.row.original;
              if (row.status !== "succeeded") return null;
              return (
                <button
                  type="button"
                  aria-label={`Refund transaction for ${row.customerName}`}
                  disabled={refundMutation.isPending}
                  onClick={() => refundMutation.mutate(row.id)}
                  className="rounded border border-black/[.08] px-3 py-1 text-xs hover:bg-black/[.04] disabled:opacity-50 dark:border-white/[.145] dark:hover:bg-[#1a1a1a]"
                >
                  Refund
                </button>
              );
            },
          }),
        ]
      : []),
  ];

  const table = useReactTable({
    data: data?.rows ?? [],
    columns,
    getCoreRowModel: getCoreRowModel(),
    manualPagination: true,
    manualSorting: true,
  });

  const total = data?.total ?? 0;
  const pageCount = Math.max(1, Math.ceil(total / query.pageSize));

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          aria-label="Search by customer name or email"
          placeholder="Search customer..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className="rounded border border-black/[.08] px-3 py-1.5 text-sm dark:border-white/[.145] dark:bg-black"
        />
        <select
          aria-label="Filter by status"
          value={query.status ?? ""}
          onChange={(e) =>
            updateQuery({ status: (e.target.value || undefined) as TransactionsQuery["status"] })
          }
          className="rounded border border-black/[.08] px-3 py-1.5 text-sm dark:border-white/[.145] dark:bg-black"
        >
          <option value="">All statuses</option>
          {TRANSACTION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {status}
            </option>
          ))}
        </select>
        <label className="flex items-center gap-1 text-sm">
          From
          <input
            type="date"
            value={query.from ? query.from.toISOString().slice(0, 10) : ""}
            onChange={(e) =>
              updateQuery({ from: e.target.value ? new Date(e.target.value) : undefined })
            }
            className="rounded border border-black/[.08] px-2 py-1 text-sm dark:border-white/[.145] dark:bg-black"
          />
        </label>
        <label className="flex items-center gap-1 text-sm">
          To
          <input
            type="date"
            value={query.to ? query.to.toISOString().slice(0, 10) : ""}
            onChange={(e) =>
              updateQuery({ to: e.target.value ? new Date(e.target.value) : undefined })
            }
            className="rounded border border-black/[.08] px-2 py-1 text-sm dark:border-white/[.145] dark:bg-black"
          />
        </label>
      </div>

      {isError && <p className="text-sm text-red-600">Failed to load transactions.</p>}

      <table className={`w-full text-sm ${isFetching && !isLoading ? "opacity-60" : ""}`}>
        <thead>
          {table.getHeaderGroups().map((headerGroup) => (
            <tr key={headerGroup.id} className="border-b border-black/[.08] text-left dark:border-white/[.145]">
              {headerGroup.headers.map((header) => {
                const sortable = ["createdAt", "amount", "status"].includes(header.column.id);
                return (
                  <th key={header.id} className="py-2 pr-4 font-medium">
                    {sortable ? (
                      <button
                        type="button"
                        onClick={() =>
                          updateQuery({
                            sortBy: header.column.id as TransactionsQuery["sortBy"],
                            sortDir:
                              query.sortBy === header.column.id && query.sortDir === "asc"
                                ? "desc"
                                : "asc",
                          })
                        }
                        className="flex items-center gap-1"
                      >
                        {flexRender(header.column.columnDef.header, header.getContext())}
                        {query.sortBy === header.column.id && (query.sortDir === "asc" ? "▲" : "▼")}
                      </button>
                    ) : (
                      flexRender(header.column.columnDef.header, header.getContext())
                    )}
                  </th>
                );
              })}
            </tr>
          ))}
        </thead>
        <tbody>
          {isLoading ? (
            Array.from({ length: 8 }, (_, i) => (
              <tr key={i} className="border-b border-black/[.04] dark:border-white/[.08]">
                {columns.map((_, colIndex) => (
                  <td key={colIndex} className="py-2 pr-4">
                    <div className="h-4 w-full max-w-32 animate-pulse rounded bg-black/[.08] dark:bg-white/[.1]" />
                  </td>
                ))}
              </tr>
            ))
          ) : table.getRowModel().rows.length === 0 ? (
            <tr>
              <td colSpan={columns.length} className="py-6 text-center text-zinc-500">
                No transactions match these filters.
              </td>
            </tr>
          ) : (
            table.getRowModel().rows.map((row) => (
              <tr key={row.id} className="border-b border-black/[.04] dark:border-white/[.08]">
                {row.getVisibleCells().map((cell) => (
                  <td key={cell.id} className="py-2 pr-4">
                    {flexRender(cell.column.columnDef.cell, cell.getContext())}
                  </td>
                ))}
              </tr>
            ))
          )}
        </tbody>
      </table>

      <div className="flex items-center justify-between text-sm">
        <span className="text-zinc-500">{total} total</span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={query.page <= 1}
            onClick={() => updateQuery({ page: query.page - 1 }, { resetPage: false })}
            className="rounded border border-black/[.08] px-3 py-1 disabled:opacity-50 dark:border-white/[.145]"
          >
            Previous
          </button>
          <span>
            Page {query.page} of {pageCount}
          </span>
          <button
            type="button"
            disabled={query.page >= pageCount}
            onClick={() => updateQuery({ page: query.page + 1 }, { resetPage: false })}
            className="rounded border border-black/[.08] px-3 py-1 disabled:opacity-50 dark:border-white/[.145]"
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
