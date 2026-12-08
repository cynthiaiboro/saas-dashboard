import { z } from "zod";

export const TRANSACTION_STATUSES = ["succeeded", "pending", "failed", "refunded"] as const;
export const SORT_FIELDS = ["createdAt", "amount", "status"] as const;

export const transactionsQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  pageSize: z.coerce.number().int().min(1).max(100).default(20),
  sortBy: z.enum(SORT_FIELDS).default("createdAt"),
  sortDir: z.enum(["asc", "desc"]).default("desc"),
  status: z.enum(TRANSACTION_STATUSES).optional(),
  from: z.coerce.date().optional(),
  to: z.coerce.date().optional(),
  q: z
    .string()
    .trim()
    .min(1)
    .optional()
    .transform((value) => (value === "" ? undefined : value)),
});

export type TransactionsQuery = z.infer<typeof transactionsQuerySchema>;

const DEFAULTS = transactionsQuerySchema.parse({});

/** Parses raw query params (from a URL or a Request), falling back to defaults on invalid input. */
export function parseTransactionsQuery(
  params: URLSearchParams | Record<string, string | undefined>
): TransactionsQuery {
  const raw = params instanceof URLSearchParams ? Object.fromEntries(params.entries()) : params;
  const result = transactionsQuerySchema.safeParse(raw);
  return result.success ? result.data : DEFAULTS;
}

/** Builds a clean query string, omitting values that match the default. */
export function toSearchParams(query: Partial<TransactionsQuery>): URLSearchParams {
  const params = new URLSearchParams();

  if (query.page !== undefined && query.page !== DEFAULTS.page) {
    params.set("page", String(query.page));
  }
  if (query.pageSize !== undefined && query.pageSize !== DEFAULTS.pageSize) {
    params.set("pageSize", String(query.pageSize));
  }
  if (query.sortBy !== undefined && query.sortBy !== DEFAULTS.sortBy) {
    params.set("sortBy", query.sortBy);
  }
  if (query.sortDir !== undefined && query.sortDir !== DEFAULTS.sortDir) {
    params.set("sortDir", query.sortDir);
  }
  if (query.status) {
    params.set("status", query.status);
  }
  if (query.from) {
    params.set("from", query.from.toISOString());
  }
  if (query.to) {
    params.set("to", query.to.toISOString());
  }
  if (query.q) {
    params.set("q", query.q);
  }

  return params;
}
