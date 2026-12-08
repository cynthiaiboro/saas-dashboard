import Link from "next/link";
import { auth } from "@/lib/auth";
import { db } from "@/lib/db";
import { ProfileForm } from "./profile-form";
import { ResetDemoDataButton } from "./reset-demo-data-button";

export default async function SettingsPage(): Promise<React.JSX.Element> {
  const session = await auth();
  const userId = session?.user?.id;
  const user = userId
    ? await db.user.findUnique({ where: { id: userId }, select: { name: true, email: true } })
    : null;

  return (
    <div className="flex flex-col gap-8 p-10">
      <div>
        <h1 className="text-xl font-semibold">Settings</h1>
      </div>

      {user && (
        <div>
          <h2 className="mb-2 text-sm font-medium">Profile</h2>
          <ProfileForm defaultValues={user} />
        </div>
      )}

      {session?.user?.role === "admin" && (
        <>
          <div>
            <h2 className="mb-2 text-sm font-medium">Users</h2>
            <Link href="/settings/users" className="text-sm underline">
              View all users
            </Link>
          </div>
          <div>
            <h2 className="mb-2 text-sm font-medium">Demo data</h2>
            <ResetDemoDataButton />
          </div>
        </>
      )}
    </div>
  );
}
