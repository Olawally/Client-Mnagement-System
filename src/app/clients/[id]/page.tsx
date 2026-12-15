import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { updateClientAction } from "../actions";
import ClientForm from "../client-form";
import DeleteClientButton from "./delete-client-button";
import type { ClientRecord } from "@/lib/clients";

type Props = {
  params: Promise<{ id: string }>;
};

export default async function ClientPage({ params }: Props) {
  const { id } = await params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) redirect("/login");

  const { data, error } = await supabase
    .from("clients")
    .select("id, user_id, name, company, email, phone, status, created_at, updated_at")
    .eq("id", id)
    .eq("user_id", user.id)
    .maybeSingle()
    .returns<ClientRecord>();

  if (error) throw error;
  if (!data) notFound();

  const updateAction = updateClientAction.bind(null, data.id);

  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <Link href="/clients" className="text-sm underline">Back to clients</Link>
      <div className="mt-6 flex items-start justify-between gap-4">
        <div>
          <p className="text-sm text-zinc-500">Client details</p>
          <h1 className="text-3xl font-semibold">{data.name}</h1>
        </div>
        <DeleteClientButton clientId={data.id} />
      </div>
      <div className="mt-8 rounded-2xl border p-6">
        <ClientForm client={data} action={updateAction} />
      </div>
    </main>
  );
}
