"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default function ResetPasswordPage() {
  const supabase = createClient();
  const router = useRouter();
  const [message, setMessage] = useState("");

  async function updatePassword(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const password = String(new FormData(event.currentTarget).get("password"));
    const { error } = await supabase.auth.updateUser({ password });
    if (error) {
      setMessage(error.message);
    } else {
      router.push("/dashboard");
      router.refresh();
    }
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-6">
      <form onSubmit={updatePassword} className="w-full rounded-2xl border p-6">
        <h1 className="text-2xl font-semibold">Choose a new password</h1>
        <input name="password" type="password" required minLength={8} className="mt-6 w-full rounded border px-3 py-2" />
        {message && <p className="mt-4 text-sm" role="status">{message}</p>}
        <button className="mt-6 w-full rounded bg-black px-4 py-2 text-white">Update password</button>
      </form>
    </main>
  );
}
