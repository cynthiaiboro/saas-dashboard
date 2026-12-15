import { auth } from "@/lib/auth";
import { PageContainer } from "../page-container";
import { pageHeadingClassName } from "../ui-classes";
import { KpisSection } from "../kpis-section";
import { TransactionsTable } from "../transactions-table";

export default async function DashboardPage(): Promise<React.JSX.Element> {
  const session = await auth();

  return (
    <PageContainer>
      <h1 className={`mb-8 ${pageHeadingClassName}`}>Transactions</h1>
      <KpisSection />
      <TransactionsTable isAdmin={session?.user?.role === "admin"} />
    </PageContainer>
  );
}
