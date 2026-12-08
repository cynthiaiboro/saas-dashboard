import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { parseTransactionsQuery } from "@/lib/transactions-query";
import { fetchTransactionsPage } from "@/lib/transactions-repo";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const query = parseTransactionsQuery(request.nextUrl.searchParams);
  const page = await fetchTransactionsPage(db, query);
  return NextResponse.json(page);
}
