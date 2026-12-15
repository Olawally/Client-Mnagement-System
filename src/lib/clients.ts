import { z } from "zod";

export const clientStatuses = ["Lead", "Active", "Inactive"] as const;

export const clientSchema = z.object({
  name: z.string().trim().min(1, "Name is required").max(200, "Name must be 200 characters or fewer"),
  company: z.string().trim().max(200, "Company must be 200 characters or fewer").optional(),
  email: z.union([
    z.literal(""),
    z.string().trim().email("Enter a valid email address").max(320, "Email must be 320 characters or fewer"),
  ]),
  phone: z.string().trim().max(50, "Phone must be 50 characters or fewer").optional(),
  status: z.enum(clientStatuses),
});

export type ClientInput = z.infer<typeof clientSchema>;

export type ClientRecord = ClientInput & {
  id: string;
  user_id: string;
  company: string | null;
  phone: string | null;
  email: string | null;
  created_at: string;
  updated_at: string;
};

export type ClientActionState = {
  error?: string;
  warning?: string;
};

export function normalizeClientInput(input: ClientInput): {
  name: string;
  company: string | null;
  email: string | null;
  phone: string | null;
  status: ClientInput["status"];
} {
  return {
    name: input.name,
    company: input.company || null,
    email: input.email || null,
    phone: input.phone || null,
    status: input.status,
  };
}

export function requiresDuplicateWarning(
  match: { id: string } | null,
  allowDuplicateWarning: boolean,
) {
  return Boolean(match && !allowDuplicateWarning);
}
