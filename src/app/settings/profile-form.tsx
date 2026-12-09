"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { profileSchema, type ProfileInput } from "@/lib/profile-schema";
import { buttonPrimaryClassName, inputClassName } from "../ui-classes";
import { updateProfile } from "./actions";

export function ProfileForm({
  defaultValues,
  email,
}: {
  defaultValues: ProfileInput;
  email: string;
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
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Name
        <input {...register("name")} className={inputClassName} />
        {errors.name && (
          <span className="text-sm text-[color:var(--status-critical)]">{errors.name.message}</span>
        )}
      </label>
      <label className="flex flex-col gap-1.5 text-sm font-medium">
        Email
        <input
          value={email}
          disabled
          className={`${inputClassName} cursor-not-allowed !bg-[color:var(--background)] text-[color:var(--muted-foreground)]`}
        />
      </label>
      <button type="submit" disabled={isSubmitting} className={`${buttonPrimaryClassName} self-start`}>
        {isSubmitting ? "Saving..." : "Save"}
      </button>
      {serverMessage && (
        <p className="text-sm text-[color:var(--muted-foreground)]">{serverMessage}</p>
      )}
    </form>
  );
}
