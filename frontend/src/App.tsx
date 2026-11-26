import { useEffect, useMemo, useState } from "react";
import type { NoteflowApi, Session, User } from "./lib/types";
import { createApi } from "./lib/api";
import { loadSession, saveSession } from "./lib/session";
import { useTheme } from "./lib/theme";
import { AuthPanel } from "./components/AuthPanel";
import { NotesWorkspace } from "./components/NotesWorkspace";

export default function App() {
  const api: NoteflowApi = useMemo(() => createApi(), []);
  const theme = useTheme();

  const [session, setSession] = useState<Session | null>(() => loadSession());
  const [user, setUser] = useState<User | null>(null);
  const [booting, setBooting] = useState<boolean>(() => loadSession() !== null);

  // Restore the signed-in user on load. An expired or invalid token signs the visitor out.
  useEffect(() => {
    if (!session) {
      setBooting(false);
      return;
    }
    let cancelled = false;
    api
      .me(session.access_token)
      .then((me) => !cancelled && setUser(me))
      .catch(() => {
        if (cancelled) return;
        saveSession(null);
        setSession(null);
      })
      .finally(() => !cancelled && setBooting(false));
    return () => {
      cancelled = true;
    };
    // Only restore once, on mount.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function handleSignedIn(next: Session) {
    saveSession(next);
    setSession(next);
    setUser(await api.me(next.access_token));
  }

  function handleSignOut() {
    saveSession(null);
    setSession(null);
    setUser(null);
  }

  const themeLabel = theme.preference === "system" ? "Auto" : theme.preference === "light" ? "Light" : "Dark";

  return (
    <div className="app">
      <header className="masthead">
        <div className="brand">
          <span className="brand-mark" aria-hidden="true">
            ¶
          </span>
          <span className="brand-name">NoteFlow</span>
          {api.mode === "demo" && <span className="badge">Demo</span>}
        </div>

        <div className="masthead-actions">
          <button type="button" className="ghost" onClick={theme.cycle} aria-label="Change theme">
            {themeLabel}
          </button>
          {user && (
            <>
              <span className="whoami">{user.username}</span>
              <button type="button" className="ghost" onClick={handleSignOut}>
                Sign out
              </button>
            </>
          )}
        </div>
      </header>

      <main className="stage">
        {booting ? (
          <p className="muted center">Loading your notes…</p>
        ) : user && session ? (
          <NotesWorkspace
            api={api}
            token={session.access_token}
            onUnauthorized={handleSignOut}
          />
        ) : (
          <AuthPanel api={api} onSignedIn={handleSignedIn} />
        )}
      </main>

      <footer className="colophon">
        {api.mode === "demo"
          ? "Demo mode: your notes are stored only in this browser."
          : "Notes are private to your account."}
      </footer>
    </div>
  );
}
