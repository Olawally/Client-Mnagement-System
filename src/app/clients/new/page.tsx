import Link from "next/link";
import ClientForm from "../client-form";
import { createClientAction } from "../actions";

export default function NewClientPage() {
  return (
    <main className="mx-auto max-w-2xl px-6 py-12">
      <Link href="/clients" className="text-sm underline">Back to clients</Link>
      <h1 className="mt-6 text-3xl font-semibold">Add client</h1>
      <p className="mt-2 text-sm text-zinc-600">Only name is required.</p>
      <div className="mt-8 rounded-2xl border p-6">
        <ClientForm action={createClientAction} />
      </div>
    </main>
  );
}
