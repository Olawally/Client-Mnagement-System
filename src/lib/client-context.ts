import { z } from "zod";

export const noteSchema = z.object({
  body: z
    .string()
    .trim()
    .min(1, "A note cannot be empty")
    .max(5000, "A note must be 5,000 characters or fewer"),
});

export const tagSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "A tag name is required")
    .max(50, "A tag name must be 50 characters or fewer"),
});

export type ContextActionState = {
  error?: string;
};

export type ClientNote = {
  id: string;
  client_id: string;
  body: string;
  created_at: string;
  updated_at: string;
};

export type ClientTag = {
  id: string;
  user_id: string;
  client_id: string | null;
  name: string;
  created_at: string;
};

export type ClientActivity = {
  id: string;
  user_id: string;
  event_type:
    | "client.created"
    | "client.updated"
    | "client.deleted"
    | "note.created"
    | "note.updated"
    | "note.deleted"
    | "tag.created"
    | "tag.updated"
    | "tag.deleted"
    | "tag.assigned"
    | "tag.unassigned";
  entity_type: "client" | "note" | "tag";
  entity_id: string;
  details: Record<string, unknown>;
  created_at: string;
};
