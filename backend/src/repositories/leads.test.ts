import { describe, it, expect } from "vitest";
import { normaliseEmail, normalisePhone, makeDedupeKey } from "./leads";

describe("normaliseEmail", () => {
  it("trims and lowercases", () => {
    expect(normaliseEmail("  Alice@Example.COM ")).toBe("alice@example.com");
  });
  it("returns null for empty/whitespace/null/undefined", () => {
    expect(normaliseEmail("")).toBeNull();
    expect(normaliseEmail("   ")).toBeNull();
    expect(normaliseEmail(null)).toBeNull();
    expect(normaliseEmail(undefined)).toBeNull();
  });
});

describe("normalisePhone", () => {
  it("strips spaces, dashes and plus", () => {
    expect(normalisePhone("+1 (555) 000-1111")).toBe("15550001111");
  });
  it("returns null for short/empty values", () => {
    expect(normalisePhone("123")).toBeNull();
    expect(normalisePhone("")).toBeNull();
    expect(normalisePhone(null)).toBeNull();
  });
});

describe("makeDedupeKey", () => {
  it("prefers email over phone", () => {
    const key = makeDedupeKey({ email: "Bob@Builder.com", phone: "+15550003333", name: "Bob" });
    expect(key).toBe("email:bob@builder.com");
  });
  it("falls back to phone when no email", () => {
    const key = makeDedupeKey({ email: null, phone: "+15550003333", name: "Bob" });
    expect(key).toBe("phone:15550003333");
  });
  it("falls back to normalised name", () => {
    const key = makeDedupeKey({ email: null, phone: null, name: "  Bob   Builder  " });
    expect(key).toBe("name:bob builder");
  });
});