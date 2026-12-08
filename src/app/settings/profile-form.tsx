"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema, type ProfileInput } from "@/lib/profile-schema";
import { updateProfile } from "./actions";

export function ProfileForm({
  defaultValues,
}: {
  defaultValues: ProfileInput;
}): React.JSX.Element {
  const [serverMessage, setServerMessage] = useState<string | null>(null);
  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm<ProfileInput>({
    resolver: zodResolver(profileSchema),
    defaultValues,
  });

  async function onSubmit(data: ProfileInput): Promise<void> {
    setServerMessage(null);
    const result = await updateProfile(data);
    setServerMessage(result.ok ? "Saved." : (result.error ?? "Something went wrong."));
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="flex max-w-sm flex-col gap-4">
      <label className="flex flex-col gap-1 text-sm">
        Name
        <input
          {...register("name")}
          className="rounded border border-black/[.08] px-3 py-2 dark:border-white/[.145] dark:bg-black"
        />
        {errors.name && <span className="text-sm text-red-600">{errors.name.message}</span>}
      </label>
      <label className="flex flex-col gap-1 text-sm">
        Email
        <input
          {...register("email")}
          type="email"
          className="rounded border border-black/[.08] px-3 py-2 dark:border-white/[.145] dark:bg-black"
        />
        {errors.email && <span className="text-sm text-red-600">{errors.email.message}</span>}
      </label>
      <button
        type="submit"
        disabled={isSubmitting}
        className="self-start rounded-full bg-foreground px-5 py-2 text-background transition-colors hover:bg-[#383838] disabled:opacity-50 dark:hover:bg-[#ccc]"
      >
        {isSubmitting ? "Saving..." : "Save"}
      </button>
      {serverMessage && (
        <p className="text-sm text-zinc-600 dark:text-zinc-400">{serverMessage}</p>
      )}
    </form>
  );
}
