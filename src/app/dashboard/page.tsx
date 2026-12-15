import { redirect } from "next/navigation";
import Link from "next/link";
import { createClient } from "@/utils/supabase/server";

export default async function DashboardPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");

  async function signOut() {
    "use server";
    const server = await createClient();
    await server.auth.signOut();
    redirect("/login");
  }

  return (
    <main className="mx-auto max-w-5xl px-6 py-12">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-sm text-zinc-500">Client Management System</p>
          <h1 className="text-3xl font-semibold">Dashboard</h1>
        </div>
        <form action={signOut}>
          <button className="rounded border px-4 py-2 text-sm">Sign out</button>
        </form>
      </div>
      <p className="mt-8">Signed in as {user.email}</p>
      <Link href="/clients" className="mt-6 inline-block rounded bg-zinc-950 px-4 py-2 font-medium text-white">
        Manage clients
      </Link>
    </main>
  );
}
