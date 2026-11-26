import { useState, type FormEvent } from "react";
import { ApiError, type NoteflowApi, type Session } from "../lib/types";
import { LIMITS, validateRegister } from "../lib/validate";

type Mode = "signin" | "register";

type Props = {
  api: NoteflowApi;
  onSignedIn: (session: Session) => Promise<void>;
};

export function AuthPanel({ api, onSignedIn }: Props) {
  const [mode, setMode] = useState<Mode>("signin");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  function switchMode(next: Mode) {
    setMode(next);
    setError(null);
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);

    if (mode === "register") {
      const problem = validateRegister(username.trim(), email.trim(), password);
      if (problem) {
        setError(problem);
        return;
      }
    }

    setBusy(true);
    try {
      if (mode === "register") {
        await api.register(username.trim(), email.trim(), password);
      }
      const session = await api.login(email.trim(), password);
      await onSignedIn(session);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const isRegister = mode === "register";

  return (
    <section className="auth" aria-labelledby="auth-title">
      <div className="auth-intro">
        <p className="eyebrow">{isRegister ? "New here?" : "Welcome back"}</p>
        <h1 id="auth-title" className="display">
          {isRegister ? "Start a notebook of your own." : "Pick up where you left off."}
        </h1>
        <p className="lede">
          Capture thoughts, search them instantly and keep everything in one calm place.
        </p>
      </div>

      <form className="card auth-form" onSubmit={handleSubmit} noValidate>
        <div className="segmented" role="tablist" aria-label="Account">
          <button
            type="button"
            role="tab"
            aria-selected={!isRegister}
            className={!isRegister ? "active" : ""}
            onClick={() => switchMode("signin")}
          >
            Sign in
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRegister}
            className={isRegister ? "active" : ""}
            onClick={() => switchMode("register")}
          >
            Create account
          </button>
        </div>

        {isRegister && (
          <label className="field">
            <span>Username</span>
            <input
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              autoComplete="username"
              maxLength={LIMITS.username.max}
              required
            />
          </label>
        )}

        <label className="field">
          <span>Email</span>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            autoComplete="email"
            required
          />
        </label>

        <label className="field">
          <span>Password</span>
          <input
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete={isRegister ? "new-password" : "current-password"}
            minLength={isRegister ? LIMITS.password.min : undefined}
            maxLength={LIMITS.password.max}
            required
          />
          {isRegister && <small className="hint">At least {LIMITS.password.min} characters.</small>}
        </label>

        {error && (
          <p className="error" role="alert">
            {error}
          </p>
        )}

        <button type="submit" className="primary" disabled={busy}>
          {busy ? "One moment…" : isRegister ? "Create account" : "Sign in"}
        </button>
      </form>
    </section>
  );
}
