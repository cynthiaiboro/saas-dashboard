import { auth } from "@/lib/auth";
import { TransactionsTable } from "./transactions-table";

export default async function Home(): Promise<React.JSX.Element> {
  const session = await auth();

  return (
    <main className="flex-1 p-6">
      <h1 className="mb-4 text-xl font-semibold">Transactions</h1>
      <TransactionsTable isAdmin={session?.user?.role === "admin"} />
    </main>
  );
}
