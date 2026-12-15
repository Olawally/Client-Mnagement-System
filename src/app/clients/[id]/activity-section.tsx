import type { ClientActivity } from "@/lib/client-context";

const labels: Record<ClientActivity["event_type"], string> = {
  "client.created": "Client created",
  "client.updated": "Client updated",
  "client.deleted": "Client deleted",
  "note.created": "Note added",
  "note.updated": "Note updated",
  "note.deleted": "Note deleted",
  "tag.created": "Tag created",
  "tag.updated": "Tag updated",
  "tag.deleted": "Tag deleted",
  "tag.assigned": "Tag assigned",
  "tag.unassigned": "Tag unassigned",
};

export default function ActivitySection({ activity }: { activity: ClientActivity[] }) {
  return (
    <section className="rounded-2xl border p-6">
      <h2 className="text-xl font-semibold">Activity</h2>
      {activity.length === 0 ? (
        <p className="mt-4 text-sm text-zinc-500">No activity yet.</p>
      ) : (
        <ol className="mt-4 space-y-4">
          {activity.map((item) => (
            <li key={item.id} className="border-l-2 border-zinc-200 pl-4">
              <p className="text-sm font-medium">{labels[item.event_type]}</p>
              <time className="text-xs text-zinc-500" dateTime={item.created_at}>
                {new Date(item.created_at).toLocaleString()}
              </time>
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
