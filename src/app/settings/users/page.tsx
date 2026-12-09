import { db } from "@/lib/db";
import { PageContainer } from "../../page-container";
import { cardClassName, pageHeadingClassName } from "../../ui-classes";

export default async function AdminUsersPage(): Promise<React.JSX.Element> {
  const users = await db.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <PageContainer>
      <h1 className={pageHeadingClassName}>Users</h1>
      <p className="mt-2 text-sm text-[color:var(--muted-foreground)]">
        View-only for now. The proxy already blocks viewers from this route.
      </p>
      <div className={`mt-8 max-w-2xl ${cardClassName}`}>
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-[color:var(--border)]">
              <th className="py-2 pr-4 font-semibold">Name</th>
              <th className="py-2 pr-4 font-semibold">Email</th>
              <th className="py-2 pr-4 font-semibold">Role</th>
              <th className="py-2 pr-4 font-semibold">Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-[color:var(--border)] last:border-0">
                <td className="py-2.5 pr-4">{user.name}</td>
                <td className="py-2.5 pr-4">{user.email}</td>
                <td className="py-2.5 pr-4 capitalize">{user.role}</td>
                <td className="py-2.5 pr-4">{user.createdAt.toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PageContainer>
  );
}
