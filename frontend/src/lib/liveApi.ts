import {
  ApiError,
  type ListOptions,
  type Note,
  type NoteflowApi,
  type NoteInput,
  type NotePage,
  type Session,
  type User,
} from "./types";

async function request<T>(baseUrl: string, path: string, init: RequestInit = {}): Promise<T> {
  const response = await fetch(`${baseUrl}${path}`, {
    ...init,
    headers: { Accept: "application/json", ...init.headers },
  });

  if (!response.ok) {
    let message = response.statusText || "Request failed";
    try {
      const body = (await response.json()) as { detail?: unknown };
      if (typeof body.detail === "string") message = body.detail;
    } catch {
      // Non-JSON error body; keep the status text.
    }
    throw new ApiError(response.status, message);
  }

  if (response.status === 204) return undefined as T;
  return (await response.json()) as T;
}

function jsonInit(method: string, body: unknown, token?: string): RequestInit {
  return {
    method,
    headers: {
      "Content-Type": "application/json",
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(body),
  };
}

function authInit(method: string, token: string): RequestInit {
  return { method, headers: { Authorization: `Bearer ${token}` } };
}

export function createLiveApi(baseUrl: string): NoteflowApi {
  const base = baseUrl.replace(/\/$/, "");

  return {
    mode: "live",

    register(username, email, password) {
      return request<User>(base, "/auth/register", jsonInit("POST", { username, email, password }));
    },

    login(email, password) {
      // The backend reads the account email from the OAuth2 "username" field.
      const form = new URLSearchParams({ username: email, password });
      return request<Session>(base, "/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/x-www-form-urlencoded" },
        body: form,
      });
    },

    me(token) {
      return request<User>(base, "/auth/me", authInit("GET", token));
    },

    listNotes(token, options: ListOptions) {
      const params = new URLSearchParams({
        skip: String(options.skip),
        limit: String(options.limit),
      });
      if (options.search) params.set("search", options.search);
      return request<NotePage>(base, `/notes?${params}`, authInit("GET", token));
    },

    getNote(token, id) {
      return request<Note>(base, `/notes/${id}`, authInit("GET", token));
    },

    createNote(token, input: NoteInput) {
      return request<Note>(base, "/notes", jsonInit("POST", input, token));
    },

    updateNote(token, id, input) {
      return request<Note>(base, `/notes/${id}`, jsonInit("PUT", input, token));
    },

    deleteNote(token, id) {
      return request<void>(base, `/notes/${id}`, authInit("DELETE", token));
    },
  };
}
