export type User = { id: number; username: string; email: string };

export type Note = { id: number; title: string; content: string | null };

export type NotePage = { items: Note[]; total: number; skip: number; limit: number };

export type Session = { access_token: string; refresh_token: string; token_type: string };

export type NoteInput = { title: string; content: string | null };

export type ListOptions = { search?: string; skip: number; limit: number };

export class ApiError extends Error {
  readonly status: number;

  constructor(status: number, message: string) {
    super(message);
    this.name = "ApiError";
    this.status = status;
  }
}

export interface NoteflowApi {
  readonly mode: "live" | "demo";
  register(username: string, email: string, password: string): Promise<User>;
  login(email: string, password: string): Promise<Session>;
  me(token: string): Promise<User>;
  listNotes(token: string, options: ListOptions): Promise<NotePage>;
  getNote(token: string, id: number): Promise<Note>;
  createNote(token: string, input: NoteInput): Promise<Note>;
  updateNote(token: string, id: number, input: Partial<NoteInput>): Promise<Note>;
  deleteNote(token: string, id: number): Promise<void>;
}
