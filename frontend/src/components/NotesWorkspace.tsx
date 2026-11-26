import { useCallback, useEffect, useState } from "react";
import { ApiError, type Note, type NoteflowApi, type NotePage } from "../lib/types";
import { NoteEditor } from "./NoteEditor";

const PAGE_SIZE = 8;

type Props = {
  api: NoteflowApi;
  token: string;
  onUnauthorized: () => void;
};

// `selected` is a note id, "new" for the composer, or null for nothing open.
type Selection = number | "new" | null;

export function NotesWorkspace({ api, token, onUnauthorized }: Props) {
  const [search, setSearch] = useState("");
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(0);
  const [data, setData] = useState<NotePage | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [selected, setSelected] = useState<Selection>(null);
  const [openNote, setOpenNote] = useState<Note | null>(null);

  // Debounce search so typing doesn't fire a request per keystroke.
  useEffect(() => {
    const timer = window.setTimeout(() => {
      setQuery(search.trim());
      setPage(0);
    }, 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await api.listNotes(token, {
        search: query || undefined,
        skip: page * PAGE_SIZE,
        limit: PAGE_SIZE,
      });
      setData(result);
    } catch (err) {
      if (err instanceof ApiError && err.status === 401) {
        onUnauthorized();
        return;
      }
      setError("Couldn't load your notes. Please try again.");
    } finally {
      setLoading(false);
    }
  }, [api, token, query, page, onUnauthorized]);

  useEffect(() => {
    void load();
  }, [load]);

  // Load the full note when one is selected from the list.
  useEffect(() => {
    if (typeof selected !== "number") {
      setOpenNote(null);
      return;
    }
    let cancelled = false;
    api
      .getNote(token, selected)
      .then((note) => !cancelled && setOpenNote(note))
      .catch((err) => {
        if (cancelled) return;
        if (err instanceof ApiError && err.status === 401) onUnauthorized();
        else setError("That note couldn't be opened.");
      });
    return () => {
      cancelled = true;
    };
  }, [api, token, selected, onUnauthorized]);

  const totalPages = data ? Math.max(1, Math.ceil(data.total / PAGE_SIZE)) : 1;

  function handleSaved(note: Note) {
    setOpenNote(note);
    setSelected(note.id);
    void load();
  }

  function handleDeleted() {
    setSelected(null);
    setOpenNote(null);
    void load();
  }

  return (
    <section className="workspace" aria-label="Your notes">
      <aside className="index">
        <div className="index-head">
          <h2 className="display small-display">Notes</h2>
          <button type="button" className="primary" onClick={() => setSelected("new")}>
            New note
          </button>
        </div>

        <label className="field search">
          <span className="sr-only">Search notes</span>
          <input
            type="search"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search titles and text"
          />
        </label>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        {loading && !data ? (
          <p className="muted">Loading…</p>
        ) : data && data.items.length === 0 ? (
          <div className="empty">
            <p className="display small-display">{query ? "Nothing matches." : "No notes yet."}</p>
            <p className="muted">{query ? "Try a different word." : "Write your first thought."}</p>
          </div>
        ) : (
          <ul className="note-list" aria-busy={loading}>
            {data?.items.map((note, index) => (
              <li key={note.id}>
                <button
                  type="button"
                  className={selected === note.id ? "note-row active" : "note-row"}
                  onClick={() => setSelected(note.id)}
                  style={{ animationDelay: `${index * 40}ms` }}
                >
                  <span className="note-title">{note.title}</span>
                  <span className="note-preview">{note.content ?? "No content"}</span>
                </button>
              </li>
            ))}
          </ul>
        )}

        {data && data.total > PAGE_SIZE && (
          <nav className="pager" aria-label="Pagination">
            <button type="button" className="ghost" onClick={() => setPage((p) => p - 1)} disabled={page === 0}>
              ← Newer
            </button>
            <span className="muted small">
              {page + 1} / {totalPages}
            </span>
            <button
              type="button"
              className="ghost"
              onClick={() => setPage((p) => p + 1)}
              disabled={page + 1 >= totalPages}
            >
              Older →
            </button>
          </nav>
        )}
      </aside>

      <div className="page">
        {selected === "new" && (
          <NoteEditor
            key="new"
            api={api}
            token={token}
            note={null}
            onSaved={handleSaved}
            onDeleted={handleDeleted}
            onUnauthorized={onUnauthorized}
          />
        )}
        {typeof selected === "number" && openNote && (
          <NoteEditor
            key={openNote.id}
            api={api}
            token={token}
            note={openNote}
            onSaved={handleSaved}
            onDeleted={handleDeleted}
            onUnauthorized={onUnauthorized}
          />
        )}
        {selected === null && (
          <div className="blank">
            <p className="display">Select a note, or begin a new one.</p>
          </div>
        )}
      </div>
    </section>
  );
}
