import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import type { ClientRecord } from "@/lib/clients";

export default async function ClientsPage() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("clients")
    .select("id, user_id, name, company, email, phone, status, created_at, updated_at")
    .eq("user_id", user.id)
    .order("name")
    .returns<ClientRecord[]>();

  if (error) throw error;

  return (
    <main className="mx-auto max-w-6xl px-6 py-12">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-500">Client Management System</p>
          <h1 className="text-3xl font-semibold">Clients</h1>
        </div>
        <Link href="/clients/new" className="rounded bg-zinc-950 px-4 py-2 font-medium text-white">
          Add client
        </Link>
      </div>

      {data.length === 0 ? (
        <div className="mt-10 rounded-2xl border border-dashed p-10 text-center">
          <h2 className="text-lg font-semibold">No clients yet</h2>
          <p className="mt-2 text-sm text-zinc-600">Add your first client to start building your list.</p>
        </div>
      ) : (
        <div className="mt-8 overflow-x-auto rounded-xl border">
          <table className="w-full min-w-[700px] text-left text-sm">
            <thead className="border-b bg-zinc-50">
              <tr>
                <th className="px-4 py-3 font-medium">Name</th>
                <th className="px-4 py-3 font-medium">Company</th>
                <th className="px-4 py-3 font-medium">Email</th>
                <th className="px-4 py-3 font-medium">Status</th>
                <th className="px-4 py-3"><span className="sr-only">Actions</span></th>
              </tr>
            </thead>
            <tbody>
              {data.map((client) => (
                <tr key={client.id} className="border-b last:border-0">
                  <td className="px-4 py-3 font-medium">{client.name}</td>
                  <td className="px-4 py-3">{client.company ?? "—"}</td>
                  <td className="px-4 py-3">{client.email ?? "—"}</td>
                  <td className="px-4 py-3">{client.status}</td>
                  <td className="px-4 py-3 text-right">
                    <Link href={`/clients/${client.id}`} className="font-medium underline">View</Link>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
}
