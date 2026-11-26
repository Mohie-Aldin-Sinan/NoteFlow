import { useEffect, useState, type KeyboardEvent } from "react";
import { ApiError, type Note, type NoteflowApi, type NoteInput } from "../lib/types";
import { LIMITS, validateNote } from "../lib/validate";

type Props = {
  api: NoteflowApi;
  token: string;
  note: Note | null; // null means "new note"
  onSaved: (note: Note) => void;
  onDeleted: (id: number) => void;
  onUnauthorized: () => void;
};

export function NoteEditor({ api, token, note, onSaved, onDeleted, onUnauthorized }: Props) {
  const [title, setTitle] = useState(note?.title ?? "");
  const [content, setContent] = useState(note?.content ?? "");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [confirmingDelete, setConfirmingDelete] = useState(false);

  // Reset the form whenever a different note is opened.
  useEffect(() => {
    setTitle(note?.title ?? "");
    setContent(note?.content ?? "");
    setError(null);
    setConfirmingDelete(false);
  }, [note]);

  const dirty = title !== (note?.title ?? "") || content !== (note?.content ?? "");
  const isNew = note === null;

  async function save() {
    setError(null);
    const input: NoteInput = { title: title.trim(), content: content.trim() || null };
    const problem = validateNote(input.title, input.content ?? "");
    if (problem) {
      setError(problem);
      return;
    }

    setBusy(true);
    try {
      const saved = isNew
        ? await api.createNote(token, input)
        : await api.updateNote(token, note.id, input);
      onSaved(saved);
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  }

  async function remove() {
    if (!note) return;
    setBusy(true);
    try {
      await api.deleteNote(token, note.id);
      onDeleted(note.id);
    } catch (err) {
      handleError(err);
    } finally {
      setBusy(false);
    }
  }

  function handleError(err: unknown) {
    if (err instanceof ApiError && err.status === 401) {
      onUnauthorized();
      return;
    }
    setError(err instanceof ApiError ? err.message : "Couldn't save. Check your connection and try again.");
  }

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "s") {
      event.preventDefault();
      if (!busy && dirty) void save();
    }
  }

  return (
    <article className="editor" onKeyDown={onKeyDown}>
      <header className="editor-head">
        <p className="eyebrow">{isNew ? "New note" : dirty ? "Unsaved changes" : "Saved"}</p>
      </header>

      <label className="field">
        <span className="sr-only">Title</span>
        <input
          className="title-input"
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Untitled thought"
          maxLength={LIMITS.title.max}
          aria-label="Title"
        />
      </label>

      <label className="field">
        <span className="sr-only">Content</span>
        <textarea
          className="body-input"
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="Start writing…"
          aria-label="Content"
          rows={14}
        />
      </label>

      <div className="editor-foot">
        <span className="muted small">
          {title.trim().length}/{LIMITS.title.max} · {content.length} characters
        </span>
        <div className="editor-actions">
          {!isNew &&
            (confirmingDelete ? (
              <>
                <button type="button" className="danger" onClick={remove} disabled={busy}>
                  Yes, delete
                </button>
                <button type="button" className="ghost" onClick={() => setConfirmingDelete(false)}>
                  Keep it
                </button>
              </>
            ) : (
              <button type="button" className="ghost" onClick={() => setConfirmingDelete(true)}>
                Delete
              </button>
            ))}
          <button type="button" className="primary" onClick={save} disabled={busy || (!isNew && !dirty)}>
            {busy ? "Saving…" : isNew ? "Create note" : "Save"}
          </button>
        </div>
      </div>

      {error && (
        <p className="error" role="alert">
          {error}
        </p>
      )}
    </article>
  );
}
