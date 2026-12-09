import { db } from "@/lib/db";
import { PageContainer } from "../../page-container";

export default async function AdminUsersPage(): Promise<React.JSX.Element> {
  const users = await db.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true },
    orderBy: { createdAt: "asc" },
  });

  return (
    <PageContainer>
      <h1 className="text-xl font-semibold">Users</h1>
      <p className="mt-2 text-sm text-zinc-600 dark:text-zinc-400">
        View-only for now. The proxy already blocks viewers from this route.
      </p>
      <div className="mt-6 max-w-2xl rounded border border-black/[.08] p-6 dark:border-white/[.145]">
        <table className="w-full text-left text-sm">
          <thead>
            <tr className="border-b border-black/[.08] dark:border-white/[.145]">
              <th className="py-2 pr-4 font-medium">Name</th>
              <th className="py-2 pr-4 font-medium">Email</th>
              <th className="py-2 pr-4 font-medium">Role</th>
              <th className="py-2 pr-4 font-medium">Joined</th>
            </tr>
          </thead>
          <tbody>
            {users.map((user) => (
              <tr key={user.id} className="border-b border-black/[.04] last:border-0 dark:border-white/[.08]">
                <td className="py-2 pr-4">{user.name}</td>
                <td className="py-2 pr-4">{user.email}</td>
                <td className="py-2 pr-4 capitalize">{user.role}</td>
                <td className="py-2 pr-4">{user.createdAt.toLocaleDateString()}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </PageContainer>
  );
}
