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
import { STATUS_COLORS, STATUS_LABELS } from "@/lib/status-colors";
import { cardClassName, inputClassName } from "./ui-classes";
import { refundTransaction } from "./refund-transaction-action";
import { Dialog } from "@/components/ui/dialog";
import { Select } from "@/components/ui/select";
import { buildReceiptHtml, receiptFileName } from "@/lib/receipt";

function EyeIcon(): React.JSX.Element {
  return (
    <svg
      aria-hidden="true"
      viewBox="0 0 20 20"
      fill="none"
      className="h-4 w-4"
    >
      <path
        d="M1.5 10S4.5 4.5 10 4.5 18.5 10 18.5 10 15.5 15.5 10 15.5 1.5 10 1.5 10Z"
        stroke="currentColor"
        strokeWidth="1.4"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="10" cy="10" r="2.5" stroke="currentColor" strokeWidth="1.4" />
    </svg>
  );
}

function downloadReceipt(tx: TransactionRow): void {
  const blob = new Blob([buildReceiptHtml(tx)], { type: "text/html" });
  const url = URL.createObjectURL(blob);
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = receiptFileName(tx);
  anchor.click();
  URL.revokeObjectURL(url);
}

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
  const [selectedTransaction, setSelectedTransaction] = useState<TransactionRow | null>(null);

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
          <div className="font-medium">{info.getValue()}</div>
          <div className="text-xs text-[color:var(--muted-foreground)]">
            {info.row.original.customerEmail}
          </div>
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
          <span className="inline-flex items-center gap-1.5">
            <span
              className="h-2 w-2 rounded-full"
              style={{ background: STATUS_COLORS[status] }}
              aria-hidden="true"
            />
            {STATUS_LABELS[status]}
          </span>
        );
      },
    }),
    columnHelper.display({
      id: "actions",
      header: "",
      cell: (info) => {
        const row = info.row.original;
        return (
          <div className="flex items-center justify-end gap-2">
            <button
              type="button"
              aria-label={`View details for ${row.customerName}`}
              onClick={(e) => {
                e.stopPropagation();
                setSelectedTransaction(row);
              }}
              className="rounded-full border border-[color:var(--border-strong)] p-1.5 text-[color:var(--muted-foreground)] transition-colors hover:bg-[color:var(--background)] hover:text-foreground"
            >
              <EyeIcon />
            </button>
            {isAdmin && row.status === "succeeded" && (
              <button
                type="button"
                aria-label={`Refund transaction for ${row.customerName}`}
                disabled={refundMutation.isPending}
                onClick={(e) => {
                  e.stopPropagation();
                  refundMutation.mutate(row.id);
                }}
                className="rounded-full border border-[color:var(--border-strong)] px-3 py-1 text-xs font-medium transition-colors hover:bg-[color:var(--background)] disabled:opacity-50"
              >
                Refund
              </button>
            )}
          </div>
        );
      },
    }),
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
  const rangeStart = total === 0 ? 0 : (query.page - 1) * query.pageSize + 1;
  const rangeEnd = Math.min(query.page * query.pageSize, total);

  return (
    <div className={`${cardClassName} flex flex-col gap-5`}>
      <div className="flex flex-wrap items-center gap-3">
        <input
          type="search"
          aria-label="Search by customer name or email"
          placeholder="Search customer..."
          value={searchInput}
          onChange={(e) => setSearchInput(e.target.value)}
          className={`${inputClassName} !py-2`}
        />
        <Select
          aria-label="Filter by status"
          value={query.status ?? ""}
          onChange={(value) =>
            updateQuery({ status: (value || undefined) as TransactionsQuery["status"] })
          }
          className="w-44"
        >
          <option value="">All statuses</option>
          {TRANSACTION_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </Select>
        <label className="flex items-center gap-2 text-sm text-[color:var(--muted-foreground)]">
          From
          <input
            type="date"
            value={query.from ? query.from.toISOString().slice(0, 10) : ""}
            onChange={(e) =>
              updateQuery({ from: e.target.value ? new Date(e.target.value) : undefined })
            }
            className={`${inputClassName} !py-2`}
          />
        </label>
        <label className="flex items-center gap-2 text-sm text-[color:var(--muted-foreground)]">
          To
          <input
            type="date"
            value={query.to ? query.to.toISOString().slice(0, 10) : ""}
            onChange={(e) =>
              updateQuery({ to: e.target.value ? new Date(e.target.value) : undefined })
            }
            className={`${inputClassName} !py-2`}
          />
        </label>
      </div>

      {isError && <p className="text-sm text-[color:var(--status-critical)]">Failed to load transactions.</p>}

      <div className="overflow-x-auto">
        <table className={`w-full text-sm ${isFetching && !isLoading ? "opacity-60" : ""}`}>
          <thead>
            {table.getHeaderGroups().map((headerGroup) => (
              <tr key={headerGroup.id} className="border-b border-[color:var(--border)] text-left">
                {headerGroup.headers.map((header) => {
                  const sortable = ["createdAt", "amount", "status"].includes(header.column.id);
                  return (
                    <th key={header.id} className="py-3 pr-4 font-semibold">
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
                <tr key={i} className="border-b border-[color:var(--border)]">
                  {columns.map((_, colIndex) => (
                    <td key={colIndex} className="py-3 pr-4">
                      <div className="h-4 w-full max-w-32 animate-pulse rounded-lg bg-[color:var(--background)]" />
                    </td>
                  ))}
                </tr>
              ))
            ) : table.getRowModel().rows.length === 0 ? (
              <tr>
                <td colSpan={columns.length} className="py-6 text-center text-[color:var(--muted-foreground)]">
                  No transactions match these filters.
                </td>
              </tr>
            ) : (
              table.getRowModel().rows.map((row) => (
                <tr
                  key={row.id}
                  onClick={() => setSelectedTransaction(row.original)}
                  className="cursor-pointer border-b border-[color:var(--border)] transition-colors last:border-0 hover:bg-[color:var(--background)]"
                >
                  {row.getVisibleCells().map((cell) => (
                    <td key={cell.id} className="py-3 pr-4">
                      {flexRender(cell.column.columnDef.cell, cell.getContext())}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <div className="flex items-center justify-between text-sm">
        <span className="text-[color:var(--muted-foreground)]">
          Showing {rangeStart}–{rangeEnd} of {total}
        </span>
        <div className="flex items-center gap-2">
          <button
            type="button"
            disabled={query.page <= 1}
            onClick={() => updateQuery({ page: query.page - 1 }, { resetPage: false })}
            className="rounded-full border border-[color:var(--border-strong)] px-4 py-1.5 font-medium transition-colors hover:bg-[color:var(--background)] disabled:opacity-50"
          >
            Previous
          </button>
          <span className="text-[color:var(--muted-foreground)]">
            Page {query.page} of {pageCount}
          </span>
          <button
            type="button"
            disabled={query.page >= pageCount}
            onClick={() => updateQuery({ page: query.page + 1 }, { resetPage: false })}
            className="rounded-full border border-[color:var(--border-strong)] px-4 py-1.5 font-medium transition-colors hover:bg-[color:var(--background)] disabled:opacity-50"
          >
            Next
          </button>
        </div>
      </div>

      <Dialog
        open={selectedTransaction !== null}
        onClose={() => setSelectedTransaction(null)}
        title="Transaction details"
      >
        {selectedTransaction && (
          <div className="flex flex-col gap-4 text-sm">
            <DetailRow label="Date">
              {new Date(selectedTransaction.createdAt).toLocaleString()}
            </DetailRow>
            <DetailRow label="Customer">
              <div>
                <div className="font-medium">{selectedTransaction.customerName}</div>
                <div className="text-xs text-[color:var(--muted-foreground)]">
                  {selectedTransaction.customerEmail}
                </div>
              </div>
            </DetailRow>
            <DetailRow label="Amount">
              {formatAmount(selectedTransaction.amount, selectedTransaction.currency)}
            </DetailRow>
            <DetailRow label="Status">
              <span className="inline-flex items-center gap-1.5">
                <span
                  className="h-2 w-2 rounded-full"
                  style={{ background: STATUS_COLORS[selectedTransaction.status] }}
                  aria-hidden="true"
                />
                {STATUS_LABELS[selectedTransaction.status]}
              </span>
            </DetailRow>
            <div className="mt-2 flex items-center gap-2">
              <button
                type="button"
                onClick={() => downloadReceipt(selectedTransaction)}
                className="rounded-full bg-[color:var(--accent)] px-4 py-1.5 text-xs font-semibold text-[color:var(--accent-foreground)] transition-colors hover:opacity-90"
              >
                Download receipt
              </button>
              {isAdmin && selectedTransaction.status === "succeeded" && (
                <button
                  type="button"
                  disabled={refundMutation.isPending}
                  onClick={() => {
                    refundMutation.mutate(selectedTransaction.id);
                    setSelectedTransaction(null);
                  }}
                  className="rounded-full border border-[color:var(--border-strong)] px-4 py-1.5 text-xs font-medium transition-colors hover:bg-[color:var(--background)] disabled:opacity-50"
                >
                  Refund
                </button>
              )}
            </div>
          </div>
        )}
      </Dialog>
    </div>
  );
}

function DetailRow({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}): React.JSX.Element {
  return (
    <div className="flex items-start justify-between gap-4 border-b border-[color:var(--border)] pb-3 last:border-0 last:pb-0">
      <span className="text-[color:var(--muted-foreground)]">{label}</span>
      <div className="text-right">{children}</div>
    </div>
  );
}
