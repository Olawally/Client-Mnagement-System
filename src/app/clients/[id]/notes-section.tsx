"use client";

import { useActionState } from "react";
import type { ClientNote } from "@/lib/client-context";
import {
  createNoteAction,
  deleteNoteAction,
  updateNoteAction,
} from "./context-actions";

type Props = {
  clientId: string;
  notes: ClientNote[];
};

export default function NotesSection({ clientId, notes }: Props) {
  const createAction = createNoteAction.bind(null, clientId);
  const [createState, createFormAction, creating] = useActionState(createAction, {});

  return (
    <section className="rounded-2xl border p-6">
      <h2 className="text-xl font-semibold">Notes</h2>
      <form action={createFormAction} className="mt-4">
        <label htmlFor="new-note" className="sr-only">Add a note</label>
        <textarea
          id="new-note"
          name="body"
          required
          maxLength={5000}
          rows={3}
          placeholder="Add a note..."
          className="w-full rounded border px-3 py-2"
        />
        {createState.error && <p role="alert" className="mt-2 text-sm text-red-700">{createState.error}</p>}
        <button disabled={creating} className="mt-3 rounded bg-zinc-950 px-4 py-2 text-sm font-medium text-white disabled:opacity-50">
          {creating ? "Adding..." : "Add note"}
        </button>
      </form>

      <div className="mt-6 space-y-4">
        {notes.length === 0 ? (
          <p className="text-sm text-zinc-500">No notes yet.</p>
        ) : notes.map((note) => (
          <NoteItem key={note.id} clientId={clientId} note={note} />
        ))}
      </div>
    </section>
  );
}

function NoteItem({ clientId, note }: { clientId: string; note: ClientNote }) {
  const updateAction = updateNoteAction.bind(null, note.id, clientId);
  const [updateState, updateFormAction, updating] = useActionState(updateAction, {});

  return (
    <article className="rounded-xl bg-zinc-50 p-4">
      <form action={updateFormAction}>
        <label htmlFor={`note-${note.id}`} className="sr-only">Edit note</label>
        <textarea
          id={`note-${note.id}`}
          name="body"
          required
          maxLength={5000}
          rows={3}
          defaultValue={note.body}
          className="w-full rounded border bg-white px-3 py-2"
        />
        {updateState.error && <p role="alert" className="mt-2 text-sm text-red-700">{updateState.error}</p>}
        <div className="mt-3 flex items-center justify-between gap-3">
          <time className="text-xs text-zinc-500" dateTime={note.updated_at}>
            Updated {new Date(note.updated_at).toLocaleString()}
          </time>
          <button disabled={updating} className="text-sm font-medium underline disabled:opacity-50">
            {updating ? "Saving..." : "Save"}
          </button>
        </div>
      </form>
      <form action={deleteNoteAction} className="mt-2 text-right">
        <input type="hidden" name="noteId" value={note.id} />
        <input type="hidden" name="clientId" value={clientId} />
        <button className="text-sm text-red-700 underline">Delete</button>
      </form>
    </article>
  );
}
