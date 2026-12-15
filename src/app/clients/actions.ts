"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/utils/supabase/server";
import {
  clientSchema,
  normalizeClientInput,
  requiresDuplicateWarning,
  type ClientActionState,
} from "@/lib/clients";

function formValues(formData: FormData) {
  return {
    name: String(formData.get("name") ?? ""),
    company: String(formData.get("company") ?? ""),
    email: String(formData.get("email") ?? ""),
    phone: String(formData.get("phone") ?? ""),
    status: String(formData.get("status") ?? "Lead"),
  };
}

async function requireUser() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) redirect("/login");
  return { supabase, user };
}

function validationError(error: unknown): ClientActionState {
  if (error instanceof Error) return { error: error.message };
  return { error: "Unable to save this client." };
}

async function findNameCompanyMatch(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  name: string,
  company: string | null,
  excludedId?: string,
) {
  if (!company) return null;

  let query = supabase
    .from("clients")
    .select("id")
    .eq("user_id", userId)
    .ilike("name", name)
    .ilike("company", company)
    .limit(1);

  if (excludedId) query = query.neq("id", excludedId);
  const { data, error } = await query;

  if (error) throw error;
  return data?.[0] ?? null;
}

export async function createClientAction(
  _previousState: ClientActionState,
  formData: FormData,
): Promise<ClientActionState> {
  const parsed = clientSchema.safeParse(formValues(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid client details." };
  }

  const { supabase, user } = await requireUser();
  const input = normalizeClientInput(parsed.data);
  const allowWarning = formData.get("allowDuplicateWarning") === "true";

  try {
    const match = await findNameCompanyMatch(supabase, user.id, input.name, input.company);
    if (requiresDuplicateWarning(match, allowWarning)) {
      return {
        warning: "A client with this name and company already exists. Confirm to add it anyway.",
      };
    }

    const { error } = await supabase.from("clients").insert({
      ...input,
      user_id: user.id,
    });

    if (error) {
      if (error.code === "23505") {
        return { error: "A client with this email already exists." };
      }
      throw error;
    }
  } catch (error) {
    return validationError(error);
  }

  revalidatePath("/clients");
  redirect("/clients");
}

export async function updateClientAction(
  clientId: string,
  _previousState: ClientActionState,
  formData: FormData,
): Promise<ClientActionState> {
  const parsed = clientSchema.safeParse(formValues(formData));
  if (!parsed.success) {
    return { error: parsed.error.issues[0]?.message ?? "Invalid client details." };
  }

  const { supabase, user } = await requireUser();
  const input = normalizeClientInput(parsed.data);
  const allowWarning = formData.get("allowDuplicateWarning") === "true";

  try {
    const match = await findNameCompanyMatch(
      supabase,
      user.id,
      input.name,
      input.company,
      clientId,
    );
    if (requiresDuplicateWarning(match, allowWarning)) {
      return {
        warning: "A client with this name and company already exists. Confirm to save it anyway.",
      };
    }

    const { error } = await supabase
      .from("clients")
      .update(input)
      .eq("id", clientId)
      .eq("user_id", user.id);

    if (error) {
      if (error.code === "23505") {
        return { error: "A client with this email already exists." };
      }
      throw error;
    }
  } catch (error) {
    return validationError(error);
  }

  revalidatePath("/clients");
  redirect(`/clients/${clientId}`);
}

export async function deleteClientAction(formData: FormData): Promise<void> {
  const clientId = String(formData.get("clientId") ?? "");
  if (!clientId) throw new Error("Client ID is required.");

  const { supabase, user } = await requireUser();
  const { error } = await supabase
    .from("clients")
    .delete()
    .eq("id", clientId)
    .eq("user_id", user.id);

  if (error) throw error;
  revalidatePath("/clients");
  redirect("/clients");
}
