import {
  ApiError,
  type ListOptions,
  type Note,
  type NoteflowApi,
  type NoteInput,
  type NotePage,
  type User,
} from "./types";
import { validateNote, validateRegister } from "./validate";

// A browser-only stand-in for the API, so the app can be hosted without a backend.
// Data lives in localStorage and never leaves the visitor's browser.

// Passwords are never stored in plain text: only a salted PBKDF2 hash is kept.
type StoredUser = User & { salt: string; passwordHash: string; token: string };
type StoredNote = Note & { userId: number };
type Store = { users: StoredUser[]; notes: StoredNote[]; nextId: number };

const STORAGE_KEY = "noteflow.demo.v1";
const PBKDF2_ITERATIONS = 100_000;

function toHex(bytes: Uint8Array): string {
  return Array.from(bytes, (b) => b.toString(16).padStart(2, "0")).join("");
}

function randomHex(byteLength: number): string {
  return toHex(crypto.getRandomValues(new Uint8Array(byteLength)));
}

async function hashPassword(password: string, salt: string): Promise<string> {
  const encoder = new TextEncoder();
  const key = await crypto.subtle.importKey("raw", encoder.encode(password), "PBKDF2", false, ["deriveBits"]);
  const bits = await crypto.subtle.deriveBits(
    { name: "PBKDF2", salt: encoder.encode(salt), iterations: PBKDF2_ITERATIONS, hash: "SHA-256" },
    key,
    256,
  );
  return toHex(new Uint8Array(bits));
}

function loadStore(): Store {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (raw) return JSON.parse(raw) as Store;
  } catch {
    // Corrupt or unavailable storage: start fresh.
  }
  return { users: [], notes: [], nextId: 1 };
}

function saveStore(store: Store): void {
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(store));
  } catch {
    throw new ApiError(507, "Browser storage is full. Delete some notes and try again.");
  }
}

function userFromToken(store: Store, token: string): StoredUser {
  const user = token ? store.users.find((u) => u.token === token) : undefined;
  if (!user) throw new ApiError(401, "Invalid token");
  return user;
}

function publicUser(user: StoredUser): User {
  return { id: user.id, username: user.username, email: user.email };
}

function publicNote(note: StoredNote): Note {
  return { id: note.id, title: note.title, content: note.content };
}

function ownNote(store: Store, userId: number, id: number): StoredNote {
  const note = store.notes.find((n) => n.id === id && n.userId === userId);
  if (!note) throw new ApiError(404, "Note not found");
  return note;
}

function withStore<T>(mutate: (store: Store) => T, persist: boolean): T {
  const store = loadStore();
  const result = mutate(store);
  if (persist) saveStore(store);
  return result;
}

export function createDemoApi(): NoteflowApi {
  return {
    mode: "demo",

    async register(username, email, password) {
      const problem = validateRegister(username, email, password);
      if (problem) throw new ApiError(422, problem);

      const salt = randomHex(16);
      const passwordHash = await hashPassword(password, salt);

      return withStore((store) => {
        if (store.users.some((u) => u.username === username)) {
          throw new ApiError(409, "Username already exists");
        }
        if (store.users.some((u) => u.email === email)) {
          throw new ApiError(409, "Email already exists");
        }
        const user: StoredUser = {
          id: store.nextId++,
          username,
          email,
          salt,
          passwordHash,
          token: randomHex(32),
        };
        store.users.push(user);
        return publicUser(user);
      }, true);
    },

    async login(email, password) {
      const store = loadStore();
      const user = store.users.find((u) => u.email === email);
      const candidate = user ? await hashPassword(password, user.salt) : null;
      if (!user || candidate !== user.passwordHash) {
        throw new ApiError(401, "Invalid email or password");
      }
      // The demo has no separate refresh flow, so the same token serves both fields.
      return { access_token: user.token, refresh_token: user.token, token_type: "bearer" };
    },

    async me(token) {
      return withStore((store) => publicUser(userFromToken(store, token)), false);
    },

    async listNotes(token, options: ListOptions) {
      return withStore((store): NotePage => {
        const user = userFromToken(store, token);
        const query = options.search?.trim().toLowerCase() ?? "";
        const mine = store.notes
          .filter((n) => n.userId === user.id)
          .filter((n) => {
            if (!query) return true;
            return n.title.toLowerCase().includes(query) || (n.content ?? "").toLowerCase().includes(query);
          })
          .sort((a, b) => b.id - a.id);

        return {
          items: mine.slice(options.skip, options.skip + options.limit).map(publicNote),
          total: mine.length,
          skip: options.skip,
          limit: options.limit,
        };
      }, false);
    },

    async getNote(token, id) {
      return withStore((store) => {
        const user = userFromToken(store, token);
        return publicNote(ownNote(store, user.id, id));
      }, false);
    },

    async createNote(token, input: NoteInput) {
      const problem = validateNote(input.title, input.content ?? "");
      if (problem) throw new ApiError(422, problem);

      return withStore((store) => {
        const user = userFromToken(store, token);
        const note: StoredNote = {
          id: store.nextId++,
          userId: user.id,
          title: input.title.trim(),
          content: input.content || null,
        };
        store.notes.push(note);
        return publicNote(note);
      }, true);
    },

    async updateNote(token, id, input) {
      return withStore((store) => {
        const user = userFromToken(store, token);
        const note = ownNote(store, user.id, id);
        if (input.title !== undefined) note.title = input.title.trim();
        if (input.content !== undefined) note.content = input.content || null;
        const problem = validateNote(note.title, note.content ?? "");
        if (problem) throw new ApiError(422, problem);
        return publicNote(note);
      }, true);
    },

    async deleteNote(token, id) {
      withStore((store) => {
        const user = userFromToken(store, token);
        ownNote(store, user.id, id);
        store.notes = store.notes.filter((n) => n.id !== id);
      }, true);
    },
  };
}
