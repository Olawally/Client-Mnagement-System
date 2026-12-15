import { describe, expect, it } from "vitest";
import { clientSchema, normalizeClientInput, requiresDuplicateWarning } from "./clients";

describe("clientSchema", () => {
  it("accepts a name-only client", () => {
    const result = clientSchema.safeParse({
      name: "  Ada Lovelace  ",
      company: "",
      email: "",
      phone: "",
      status: "Lead",
    });

    expect(result.success).toBe(true);
    if (result.success) {
      expect(normalizeClientInput(result.data)).toEqual({
        name: "Ada Lovelace",
        company: null,
        email: null,
        phone: null,
        status: "Lead",
      });
    }
  });

  it("rejects an empty name", () => {
    const result = clientSchema.safeParse({
      name: "   ",
      company: "",
      email: "",
      phone: "",
      status: "Lead",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an invalid email", () => {
    const result = clientSchema.safeParse({
      name: "Ada Lovelace",
      company: "",
      email: "not-an-email",
      phone: "",
      status: "Active",
    });

    expect(result.success).toBe(false);
  });

  it("rejects an unsupported status", () => {
    const result = clientSchema.safeParse({
      name: "Ada Lovelace",
      company: "",
      email: "",
      phone: "",
      status: "Prospect",
    });

    expect(result.success).toBe(false);
  });
});

describe("requiresDuplicateWarning", () => {
  it("requires confirmation for a matching name and company", () => {
    expect(requiresDuplicateWarning({ id: "existing-client" }, false)).toBe(true);
  });

  it("allows an explicitly confirmed duplicate", () => {
    expect(requiresDuplicateWarning({ id: "existing-client" }, true)).toBe(false);
  });

  it("does not warn when no match exists", () => {
    expect(requiresDuplicateWarning(null, false)).toBe(false);
  });
});
