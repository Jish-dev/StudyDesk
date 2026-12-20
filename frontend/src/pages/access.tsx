import { useState, type FormEvent } from "react";
import { Link } from "react-router-dom";
import { BookOpen, Eye, EyeOff, LockKeyhole } from "lucide-react";
import { today, addDays, niceDate } from "../data";
import { api, message, type Profile } from "../services/api";
export function Access({
  signup,
  open,
  onEnter,
}: {
  signup: boolean;
  open: boolean;
  onEnter: (p: Profile) => void;
}) {
  const [error, setError] = useState(""),
    [busy, setBusy] = useState(false),
    [show, setShow] = useState(false);
  const [start, setStart] = useState(today());
  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true);
    setError("");
    try {
      const body = Object.fromEntries(new FormData(e.currentTarget));
      const { data } = await api.post<{ data: Profile }>(
        signup ? "/auth/register" : "/auth/login",
        body,
      );
      onEnter(data.data);
    } catch (err) {
      setError(message(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <main className="sd-login">
      <section className="panel sd-access">
        <div className="brand">
          <div className="brand-mark">
            <BookOpen size={23} />
          </div>
          <strong>
            StudyDesk<span>.</span>
          </strong>
        </div>
        <h1>{signup ? "Create your study plan" : "Welcome back"}</h1>
        <p>
          {signup
            ? "Start a personal 154-day Kerala PSC timetable."
            : "Sign in to open your study workspace."}
        </p>
        <form className="sd-form" onSubmit={submit}>
          {signup && (
            <label>
              Name
              <input autoComplete="name" name="name" maxLength={100} required />
            </label>
          )}
          <label>
            Email
            <input
              name="email"
              type="email"
              autoComplete="email"
              required
              maxLength={254}
            />
          </label>
          <label>
            Password
            <span className="sd-pass">
              <input
                name="password"
                type={show ? "text" : "password"}
                required
                minLength={signup ? 12 : 1}
                maxLength={72}
                autoComplete={signup ? "new-password" : "current-password"}
              />
              <button
                type="button"
                aria-label={show ? "Hide password" : "Show password"}
                onClick={() => setShow(!show)}
              >
                {show ? <EyeOff size={18} /> : <Eye size={18} />}
              </button>
            </span>
            {signup && (
              <small>At least 12 characters, up to 72 UTF-8 bytes.</small>
            )}
          </label>
          {signup && (
            <label>
              First study day
              <input
                type="date"
                name="start"
                required
                min="1900-01-01"
                max="2099-12-31"
                value={start}
                onChange={(e) => setStart(e.target.value)}
              />
              {start && (
                <small>Plan ends {niceDate(addDays(start, 153))}</small>
              )}
            </label>
          )}
          {error && <div role="alert">{error}</div>}
          <button className="button primary" disabled={busy}>
            {busy ? "Please wait…" : signup ? "Create account" : "Sign in"}
          </button>
        </form>
        {signup ? (
          <p>
            Already registered? <Link to="/login">Sign in</Link>
          </p>
        ) : (
          open && (
            <p>
              New to StudyDesk? <Link to="/register">Create account</Link>
            </p>
          )
        )}
        <div className="sd-private">
          <LockKeyhole size={16} /> Your notes and progress stay in your
          account.
        </div>
      </section>
    </main>
  );
}
