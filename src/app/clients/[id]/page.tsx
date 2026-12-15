import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import { updateClientAction } from "../actions";
import ClientForm from "../client-form";
import DeleteClientButton from "./delete-client-button";
import NotesSection from "./notes-section";
import TagsSection from "./tags-section";
import ActivitySection from "./activity-section";
import type { ClientRecord } from "@/lib/clients";
import type {
  ClientActivity,
  ClientNote,
  ClientTag,
} from "@/lib/client-context";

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

  const [notesResult, tagsResult, assignmentsResult, activityResult] = await Promise.all([
    supabase
      .from("client_notes")
      .select("id, client_id, body, created_at, updated_at")
      .eq("client_id", data.id)
      .order("created_at", { ascending: false })
      .returns<ClientNote[]>(),
    supabase
      .from("tags")
      .select("id, user_id, name, created_at")
      .eq("user_id", user.id)
      .order("name")
      .returns<ClientTag[]>(),
    supabase
      .from("client_tags")
      .select("tag_id")
      .eq("client_id", data.id),
    supabase
      .from("client_activity")
      .select("id, user_id, client_id, event_type, entity_type, entity_id, details, created_at")
      .eq("user_id", user.id)
      .eq("client_id", data.id)
      .order("created_at", { ascending: false })
      .limit(100)
      .returns<ClientActivity[]>(),
  ]);

  const contextError =
    notesResult.error ??
    tagsResult.error ??
    assignmentsResult.error ??
    activityResult.error;
  if (contextError) throw contextError;

  const assignmentIds = new Set(
    (assignmentsResult.data ?? []).map((assignment) => assignment.tag_id),
  );
  const assignedTags = (tagsResult.data ?? []).filter((tag) =>
    assignmentIds.has(tag.id),
  );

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
      <div className="mt-8 grid gap-8 lg:grid-cols-2">
        <NotesSection clientId={data.id} notes={notesResult.data ?? []} />
        <div className="space-y-8">
          <TagsSection
            clientId={data.id}
            tags={tagsResult.data ?? []}
            assignedTags={assignedTags}
          />
          <ActivitySection activity={activityResult.data ?? []} />
        </div>
      </div>
    </main>
  );
}
