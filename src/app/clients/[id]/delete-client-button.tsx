"use client";

import { useTransition } from "react";
import { deleteClientAction } from "../actions";

export default function DeleteClientButton({ clientId }: { clientId: string }) {
  const [pending, startTransition] = useTransition();

  function removeClient() {
    if (!window.confirm("Permanently delete this client and its related data?")) return;
    const formData = new FormData();
    formData.set("clientId", clientId);
    startTransition(() => {
      void deleteClientAction(formData);
    });
  }

  return (
    <button type="button" onClick={removeClient} disabled={pending} className="rounded border border-red-300 px-4 py-2 text-sm font-medium text-red-700 disabled:opacity-50">
      {pending ? "Deleting..." : "Delete permanently"}
    </button>
  );
}
