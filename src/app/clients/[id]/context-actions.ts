"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import {
  noteSchema,
  tagSchema,
  type ContextActionState,
} from "@/lib/client-context";

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");
  return { supabase, user };
}

function actionError(error: unknown): ContextActionState {
  if (error instanceof Error) return { error: error.message };
  return { error: "Unable to save this change." };
}

async function requireOwnedClient(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  clientId: string,
) {
  const { data, error } = await supabase
    .from("clients")
    .select("id")
    .eq("id", clientId)
    .eq("user_id", userId)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("Client not found.");
}

async function requireOwnedNote(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  noteId: string,
) {
  const { data, error } = await supabase
    .from("client_notes")
    .select("id, client_id")
    .eq("id", noteId)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("Note not found.");

  const { data: client, error: clientError } = await supabase
    .from("clients")
    .select("id")
    .eq("id", data.client_id)
    .eq("user_id", userId)
    .maybeSingle();

  if (clientError) throw clientError;
  if (!client) throw new Error("Note not found.");
}

export async function createNoteAction(
  clientId: string,
  _previousState: ContextActionState,
  formData: FormData,
): Promise<ContextActionState> {
  const parsed = noteSchema.safeParse({ body: String(formData.get("body") ?? "") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid note." };
  }

  const { supabase, user } = await requireUser();

  try {
    await requireOwnedClient(supabase, user.id, clientId);
    const { error } = await supabase.from("client_notes").insert({
      client_id: clientId,
      body: parsed.data.body,
    });
    if (error) throw error;
  } catch (error) {
    return actionError(error);
  }

  revalidatePath(`/clients/${clientId}`);
  return {};
}

export async function updateNoteAction(
  noteId: string,
  clientId: string,
  _previousState: ContextActionState,
  formData: FormData,
): Promise<ContextActionState> {
  const parsed = noteSchema.safeParse({ body: String(formData.get("body") ?? "") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid note." };
  }

  const { supabase, user } = await requireUser();

  try {
    await requireOwnedNote(supabase, user.id, noteId);
    const { error } = await supabase
      .from("client_notes")
      .update({ body: parsed.data.body })
      .eq("id", noteId);
    if (error) throw error;
  } catch (error) {
    return actionError(error);
  }

  revalidatePath(`/clients/${clientId}`);
  return {};
}

export async function deleteNoteAction(formData: FormData): Promise<void> {
  const noteId = String(formData.get("noteId") ?? "");
  const clientId = String(formData.get("clientId") ?? "");
  if (!noteId || !clientId) throw new Error("Note and client IDs are required.");

  const { supabase, user } = await requireUser();
  await requireOwnedNote(supabase, user.id, noteId);

  const { error } = await supabase
    .from("client_notes")
    .delete()
    .eq("id", noteId);
  if (error) throw error;

  revalidatePath(`/clients/${clientId}`);
}

export async function createTagAction(
  clientId: string,
  _previousState: ContextActionState,
  formData: FormData,
): Promise<ContextActionState> {
  const parsed = tagSchema.safeParse({ name: String(formData.get("name") ?? "") });
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid tag." };
  }

  const { supabase, user } = await requireUser();

  try {
    await requireOwnedClient(supabase, user.id, clientId);

    const { data: existingTag, error } = await supabase
      .from("tags")
      .select("id")
      .eq("user_id", user.id)
      .ilike("name", parsed.data.name)
      .maybeSingle();

    if (error) throw error;

    let tag = existingTag;
    if (!tag) {
      const inserted = await supabase
        .from("tags")
        .insert({ user_id: user.id, name: parsed.data.name })
        .select("id")
        .single();
      if (inserted.error || !inserted.data) {
        throw inserted.error ?? new Error("Unable to create tag.");
      }
      tag = inserted.data;
    }

    const { error: assignmentError } = await supabase
      .from("client_tags")
      .upsert(
        { client_id: clientId, tag_id: tag.id },
        { onConflict: "client_id,tag_id", ignoreDuplicates: true },
      );
    if (assignmentError) throw assignmentError;
  } catch (error) {
    return actionError(error);
  }

  revalidatePath(`/clients/${clientId}`);
  return {};
}

export async function assignTagAction(formData: FormData): Promise<void> {
  const clientId = String(formData.get("clientId") ?? "");
  const tagId = String(formData.get("tagId") ?? "");
  if (!clientId || !tagId) throw new Error("Client and tag IDs are required.");

  const { supabase, user } = await requireUser();
  await requireOwnedClient(supabase, user.id, clientId);

  const { error } = await supabase
    .from("client_tags")
    .upsert(
      { client_id: clientId, tag_id: tagId },
      { onConflict: "client_id,tag_id", ignoreDuplicates: true },
    );
  if (error) throw error;

  revalidatePath(`/clients/${clientId}`);
}

export async function removeTagAction(formData: FormData): Promise<void> {
  const clientId = String(formData.get("clientId") ?? "");
  const tagId = String(formData.get("tagId") ?? "");
  if (!clientId || !tagId) throw new Error("Client and tag IDs are required.");

  const { supabase, user } = await requireUser();
  await requireOwnedClient(supabase, user.id, clientId);

  const { error } = await supabase
    .from("client_tags")
    .delete()
    .eq("client_id", clientId)
    .eq("tag_id", tagId);
  if (error) throw error;

  revalidatePath(`/clients/${clientId}`);
}

export async function deleteTagAction(formData: FormData): Promise<void> {
  const clientId = String(formData.get("clientId") ?? "");
  const tagId = String(formData.get("tagId") ?? "");
  if (!clientId || !tagId) throw new Error("Client and tag IDs are required.");

  const { supabase, user } = await requireUser();
  await requireOwnedClient(supabase, user.id, clientId);

  const { error } = await supabase
    .from("tags")
    .delete()
    .eq("id", tagId)
    .eq("user_id", user.id);
  if (error) throw error;

  revalidatePath(`/clients/${clientId}`);
}
