import { describe, expect, it } from "vitest";
import { noteSchema, tagSchema } from "./client-context";

describe("noteSchema", () => {
  it("accepts and trims a note", () => {
    const result = noteSchema.safeParse({ body: "  Follow up next week.  " });

    expect(result.success).toBe(true);
    if (result.success) expect(result.data.body).toBe("Follow up next week.");
  });

  it("rejects an empty note", () => {
    expect(noteSchema.safeParse({ body: "   " }).success).toBe(false);
  });
});

describe("tagSchema", () => {
  it("accepts and trims a tag name", () => {
    const result = tagSchema.safeParse({ name: "  Priority  " });

    expect(result.success).toBe(true);
    if (result.success) expect(result.data.name).toBe("Priority");
  });

  it("rejects an empty tag name", () => {
    expect(tagSchema.safeParse({ name: "   " }).success).toBe(false);
  });

  it("rejects a tag longer than 50 characters", () => {
    expect(tagSchema.safeParse({ name: "x".repeat(51) }).success).toBe(false);
  });
});
