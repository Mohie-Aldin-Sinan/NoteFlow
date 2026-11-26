import { beforeEach, describe, expect, it } from "vitest";
import { createDemoApi } from "./demoApi";
import { ApiError } from "./types";

const api = createDemoApi();

async function signedInToken(username = "ada", email = "ada@example.com") {
  await api.register(username, email, "correct-horse");
  const session = await api.login(email, "correct-horse");
  return session.access_token;
}

beforeEach(() => {
  window.localStorage.clear();
});

describe("demo API accounts", () => {
  it("registers and logs in", async () => {
    const user = await api.register("grace", "grace@example.com", "password123");
    expect(user).toEqual({ id: expect.any(Number), username: "grace", email: "grace@example.com" });

    const session = await api.login("grace@example.com", "password123");
    expect(session.access_token).toBeTruthy();
  });

  it("never stores the password in plain text", async () => {
    await api.register("grace", "grace@example.com", "password123");
    const stored = window.localStorage.getItem("noteflow.demo.v1") ?? "";
    expect(stored).toContain("grace@example.com");
    expect(stored).not.toContain("password123");
  });

  it("rejects duplicate usernames and emails", async () => {
    await api.register("grace", "grace@example.com", "password123");
    await expect(api.register("grace", "other@example.com", "password123")).rejects.toMatchObject({ status: 409 });
    await expect(api.register("other", "grace@example.com", "password123")).rejects.toMatchObject({ status: 409 });
  });

  it("refuses a wrong password with 401", async () => {
    await api.register("grace", "grace@example.com", "password123");
    await expect(api.login("grace@example.com", "nope")).rejects.toBeInstanceOf(ApiError);
    await expect(api.login("grace@example.com", "nope")).rejects.toMatchObject({ status: 401 });
  });

  it("returns the current user for a valid token and 401 otherwise", async () => {
    const token = await signedInToken();
    expect((await api.me(token)).username).toBe("ada");
    await expect(api.me("garbage")).rejects.toMatchObject({ status: 401 });
  });
});

describe("demo API notes", () => {
  it("creates, lists, updates and deletes a note", async () => {
    const token = await signedInToken();
    const created = await api.createNote(token, { title: "First idea", content: "Something worth keeping" });

    const page = await api.listNotes(token, { skip: 0, limit: 10 });
    expect(page.total).toBe(1);
    expect(page.items[0].id).toBe(created.id);

    const updated = await api.updateNote(token, created.id, { title: "Better idea" });
    expect(updated.title).toBe("Better idea");
    expect(updated.content).toBe("Something worth keeping");

    await api.deleteNote(token, created.id);
    expect((await api.listNotes(token, { skip: 0, limit: 10 })).total).toBe(0);
  });

  it("keeps each user's notes private", async () => {
    const ada = await signedInToken("ada", "ada@example.com");
    const grace = await signedInToken("grace", "grace@example.com");
    const note = await api.createNote(ada, { title: "Private thought", content: null });

    await expect(api.getNote(grace, note.id)).rejects.toMatchObject({ status: 404 });
    await expect(api.deleteNote(grace, note.id)).rejects.toMatchObject({ status: 404 });
    expect((await api.listNotes(grace, { skip: 0, limit: 10 })).total).toBe(0);
  });

  it("searches titles and content, and paginates", async () => {
    const token = await signedInToken();
    await api.createNote(token, { title: "Garden plans", content: "tomatoes and basil" });
    await api.createNote(token, { title: "Reading list", content: "a long novel" });
    await api.createNote(token, { title: "Recipe ideas", content: "basil pesto" });

    const byContent = await api.listNotes(token, { search: "basil", skip: 0, limit: 10 });
    expect(byContent.total).toBe(2);

    const paged = await api.listNotes(token, { skip: 0, limit: 2 });
    expect(paged.items).toHaveLength(2);
    expect(paged.total).toBe(3);
  });

  it("applies the same validation rules as the API", async () => {
    const token = await signedInToken();
    await expect(api.createNote(token, { title: "ab", content: null })).rejects.toMatchObject({ status: 422 });
    await expect(api.createNote(token, { title: "Fine", content: "abc" })).rejects.toMatchObject({ status: 422 });
  });
});
