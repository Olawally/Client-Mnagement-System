"use client";

import { useActionState, useState } from "react";
import { clientStatuses, type ClientActionState, type ClientRecord } from "@/lib/clients";

type Props = {
  client?: ClientRecord;
  action: (
    previousState: ClientActionState,
    formData: FormData,
  ) => Promise<ClientActionState>;
};

export default function ClientForm({ client, action }: Props) {
  const [state, formAction, pending] = useActionState(action, {});
  const [allowDuplicateWarning, setAllowDuplicateWarning] = useState(false);

  return (
    <form action={formAction} className="grid gap-5">
      <input type="hidden" name="allowDuplicateWarning" value={String(allowDuplicateWarning)} />
      <label className="grid gap-2 text-sm font-medium">
        Name <span aria-hidden="true">*</span>
        <input name="name" defaultValue={client?.name} required maxLength={200} className="rounded border px-3 py-2" />
      </label>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-medium">
          Company
          <input name="company" defaultValue={client?.company ?? ""} maxLength={200} className="rounded border px-3 py-2" />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Status
          <select name="status" defaultValue={client?.status ?? "Lead"} className="rounded border px-3 py-2">
            {clientStatuses.map((status) => <option key={status}>{status}</option>)}
          </select>
        </label>
      </div>
      <div className="grid gap-5 sm:grid-cols-2">
        <label className="grid gap-2 text-sm font-medium">
          Email
          <input name="email" type="email" defaultValue={client?.email ?? ""} maxLength={320} className="rounded border px-3 py-2" />
        </label>
        <label className="grid gap-2 text-sm font-medium">
          Phone
          <input name="phone" defaultValue={client?.phone ?? ""} maxLength={50} className="rounded border px-3 py-2" />
        </label>
      </div>
      {state.error && <p role="alert" className="rounded bg-red-50 p-3 text-sm text-red-700">{state.error}</p>}
      {state.warning && (
        <div role="alert" className="rounded bg-amber-50 p-3 text-sm text-amber-900">
          <p>{state.warning}</p>
          <label className="mt-3 flex items-center gap-2">
            <input
              type="checkbox"
              checked={allowDuplicateWarning}
              onChange={(event) => setAllowDuplicateWarning(event.target.checked)}
            />
            Add or save anyway
          </label>
        </div>
      )}
      <button disabled={pending || Boolean(state.warning && !allowDuplicateWarning)} className="rounded bg-zinc-950 px-4 py-2 font-medium text-white disabled:cursor-not-allowed disabled:opacity-50">
        {pending ? "Saving..." : client ? "Save changes" : "Add client"}
      </button>
    </form>
  );
}
