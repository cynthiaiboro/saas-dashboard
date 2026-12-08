import { NextResponse, type NextRequest } from "next/server";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { parseTransactionsQuery } from "@/lib/transactions-query";
import { fetchKpis } from "@/lib/kpis";

export async function GET(request: NextRequest): Promise<NextResponse> {
  const session = await auth();
  if (!session) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { from, to } = parseTransactionsQuery(request.nextUrl.searchParams);
  const kpis = await fetchKpis(db, { from, to });
  return NextResponse.json(kpis);
}
