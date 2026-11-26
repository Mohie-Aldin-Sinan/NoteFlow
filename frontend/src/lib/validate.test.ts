import { describe, expect, it } from "vitest";
import { validateNote, validateRegister } from "./validate";

describe("validateRegister", () => {
  it("accepts a valid registration", () => {
    expect(validateRegister("ada", "ada@example.com", "password1")).toBeNull();
  });

  it("flags short usernames, bad emails and short passwords", () => {
    expect(validateRegister("ad", "ada@example.com", "password1")).toMatch(/Username/);
    expect(validateRegister("ada", "not-an-email", "password1")).toMatch(/email/);
    expect(validateRegister("ada", "ada@example.com", "short")).toMatch(/Password/);
  });
});

describe("validateNote", () => {
  it("allows an empty body but requires a real title", () => {
    expect(validateNote("Title", "")).toBeNull();
    expect(validateNote("ab", "")).toMatch(/Title/);
  });

  it("rejects a body that is too short to be useful", () => {
    expect(validateNote("Title", "abc")).toMatch(/Content/);
    expect(validateNote("Title", "abcde")).toBeNull();
  });
});
