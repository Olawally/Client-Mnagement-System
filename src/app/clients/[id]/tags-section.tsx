"use client";

import { useActionState } from "react";
import type { ClientTag } from "@/lib/client-context";
import {
  assignTagAction,
  createTagAction,
  deleteTagAction,
  removeTagAction,
} from "./context-actions";

type Props = {
  clientId: string;
  tags: ClientTag[];
  assignedTags: ClientTag[];
};

export default function TagsSection({ clientId, tags, assignedTags }: Props) {
  const createAction = createTagAction.bind(null, clientId);
  const [createState, createFormAction, creating] = useActionState(createAction, {});
  const assignedIds = new Set(assignedTags.map((tag) => tag.id));
  const availableTags = tags.filter((tag) => !assignedIds.has(tag.id));

  return (
    <section className="rounded-2xl border p-6">
      <h2 className="text-xl font-semibold">Tags</h2>
      <form action={createFormAction} className="mt-4 flex gap-2">
        <label htmlFor="new-tag" className="sr-only">Create and assign a tag</label>
        <input
          id="new-tag"
          name="name"
          required
          maxLength={50}
          placeholder="New tag"
          className="min-w-0 flex-1 rounded border px-3 py-2"
        />
        <button disabled={creating} className="rounded bg-zinc-950 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
          {creating ? "Adding..." : "Add"}
        </button>
      </form>
      {createState.error && <p role="alert" className="mt-2 text-sm text-red-700">{createState.error}</p>}

      <div className="mt-5">
        <h3 className="text-sm font-medium">Assigned</h3>
        {assignedTags.length === 0 ? (
          <p className="mt-2 text-sm text-zinc-500">No tags assigned.</p>
        ) : (
          <div className="mt-2 flex flex-wrap gap-2">
            {assignedTags.map((tag) => (
              <form key={tag.id} action={removeTagAction} className="inline-flex items-center gap-1 rounded-full bg-zinc-100 px-3 py-1 text-sm">
                <input type="hidden" name="clientId" value={clientId} />
                <input type="hidden" name="tagId" value={tag.id} />
                <span>{tag.name}</span>
                <button aria-label={`Remove ${tag.name}`} className="font-semibold">×</button>
              </form>
            ))}
          </div>
        )}
      </div>

      {availableTags.length > 0 && (
        <div className="mt-5">
          <h3 className="text-sm font-medium">Available tags</h3>
          <div className="mt-2 flex flex-wrap gap-2">
            {availableTags.map((tag) => (
              <div key={tag.id} className="inline-flex items-center gap-1 rounded-full border px-3 py-1 text-sm">
                <form action={assignTagAction}>
                  <input type="hidden" name="clientId" value={clientId} />
                  <input type="hidden" name="tagId" value={tag.id} />
                  <button className="underline">{tag.name}</button>
                </form>
                <form action={deleteTagAction}>
                  <input type="hidden" name="clientId" value={clientId} />
                  <input type="hidden" name="tagId" value={tag.id} />
                  <button aria-label={`Delete ${tag.name}`} className="text-red-700">×</button>
                </form>
              </div>
            ))}
          </div>
        </div>
      )}
    </section>
  );
}
