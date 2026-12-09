import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { PageContainer } from "../page-container";
import { cardClassName, pageHeadingClassName } from "../ui-classes";
import { ProfileForm } from "./profile-form";
import { ResetDemoDataButton } from "./reset-demo-data-button";

export default async function SettingsPage(): Promise<React.JSX.Element> {
  const session = await auth();
  const userId = session?.user?.id;
  const user = userId
    ? await db.user.findUnique({ where: { id: userId }, select: { name: true, email: true } })
    : null;

  return (
    <PageContainer>
      <h1 className={`mb-8 ${pageHeadingClassName}`}>Settings</h1>

      <div className="flex flex-col gap-6">
        {user && (
          <section className={cardClassName}>
            <h2 className="mb-4 text-sm font-semibold">Profile</h2>
            <ProfileForm defaultValues={{ name: user.name }} email={user.email} />
          </section>
        )}

        {session?.user?.role === "admin" && (
          <>
            <section className={cardClassName}>
              <h2 className="mb-2 text-sm font-semibold">Users</h2>
              <Link
                href="/settings/users"
                className="text-sm font-medium text-[color:var(--accent)] underline hover:no-underline"
              >
                View all users
              </Link>
            </section>
            <section className={cardClassName}>
              <h2 className="mb-2 text-sm font-semibold">Demo data</h2>
              <ResetDemoDataButton />
            </section>
          </>
        )}
      </div>
    </PageContainer>
  );
}
