"use client";

import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { createClient } from "@/utils/supabase/client";

export default function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const supabase = createClient();
  const [mode, setMode] = useState<"sign-in" | "sign-up" | "reset">("sign-in");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setMessage("");
    const form = new FormData(event.currentTarget);
    const email = String(form.get("email"));
    const password = String(form.get("password") ?? "");

    if (mode === "sign-up") {
      const { error } = await supabase.auth.signUp({
        email,
        password,
        options: { emailRedirectTo: `${window.location.origin}/auth/callback` },
      });
      setMessage(error ? error.message : "Check your email to confirm your account.");
    } else if (mode === "reset") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/auth/callback?next=/reset-password`,
      });
      setMessage(error ? error.message : "Check your email for the password reset link.");
    } else {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) {
        setMessage(error.message);
      } else {
        router.push(searchParams.get("next") ?? "/dashboard");
        router.refresh();
      }
    }
    setSubmitting(false);
  }

  return (
    <main className="mx-auto flex min-h-screen max-w-md items-center px-6">
      <form onSubmit={submit} className="w-full rounded-2xl border p-6">
        <h1 className="text-2xl font-semibold">
          {mode === "sign-in" ? "Sign in" : mode === "sign-up" ? "Create account" : "Reset password"}
        </h1>
        <label className="mt-6 block text-sm">
          Email
          <input name="email" type="email" required className="mt-2 w-full rounded border px-3 py-2" />
        </label>
        {mode !== "reset" && (
          <label className="mt-4 block text-sm">
            Password
            <input name="password" type="password" required minLength={8} className="mt-2 w-full rounded border px-3 py-2" />
          </label>
        )}
        {message && <p className="mt-4 text-sm" role="status">{message}</p>}
        <button disabled={submitting} className="mt-6 w-full rounded bg-black px-4 py-2 text-white disabled:opacity-60">
          {submitting ? "Please wait..." : mode === "sign-in" ? "Sign in" : mode === "sign-up" ? "Create account" : "Send reset link"}
        </button>
        <div className="mt-4 flex flex-wrap justify-between gap-2 text-sm">
          <button type="button" onClick={() => setMode(mode === "sign-in" ? "sign-up" : "sign-in")}>
            {mode === "sign-in" ? "Create account" : "Sign in"}
          </button>
          {mode !== "reset" && (
            <button type="button" onClick={() => setMode("reset")}>Forgot password</button>
          )}
        </div>
      </form>
    </main>
  );
}
