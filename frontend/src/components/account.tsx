import {
  createContext,
  useContext,
  useState,
  type FormEvent,
  type ComponentProps,
} from "react";
import { LogOut, LockKeyhole } from "lucide-react";
import { api, base, message, announce, type Profile } from "../services/api";
import toast from "react-hot-toast";
export const AccountContext = createContext<{
  user: Profile;
  signOut: () => void;
} | null>(null);
export function useAccount() {
  const state = useContext(AccountContext);
  if (!state) throw Error("Sign in to view this page.");
  return state;
}
export function PaperLink({
  href = "",
  children,
  ...rest
}: ComponentProps<"a">) {
  const { user } = useAccount();
  return user.papers ? (
    <a {...rest} href={base + href} target="_blank" rel="noopener noreferrer">
      {children}
    </a>
  ) : (
    <span className="paper-locked">
      {rest.className === "qs-source" ? (
        children
      ) : (
        <>
          <LockKeyhole size={14} /> PDF restricted
        </>
      )}
    </span>
  );
}
export function AccountSettings({ saving }: { saving: boolean }) {
  const { user, signOut } = useAccount();
  const [busy, setBusy] = useState(false);
  async function change(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const form = e.currentTarget,
      values = new FormData(form);
    if (values.get("password") !== values.get("confirm")) {
      toast.error("The passwords must match.");
      return;
    }
    setBusy(true);
    try {
      await api.patch("/auth/password", {
        current: values.get("current"),
        password: values.get("password"),
      });
      form.reset();
      announce();
      toast.success("Password changed. Other sessions were signed out.");
    } catch (err) {
      toast.error(message(err));
    } finally {
      setBusy(false);
    }
  }
  return (
    <section className="panel pad">
      <div className="toolbar">
        <div>
          <h3>Account</h3>
          <p className="muted">{user.email}</p>
        </div>
        <button className="button" disabled={saving || busy} onClick={signOut}>
          <LogOut size={17} />
          Sign out
        </button>
      </div>
      <details className="sd-guide">
        <summary>Change password</summary>
        <form className="sd-form" onSubmit={change}>
          <label>
            Current password
            <input
              autoComplete="current-password"
              required
              name="current"
              type="password"
            />
          </label>
          <label>
            New password
            <input
              autoComplete="new-password"
              minLength={12}
              required
              name="password"
              type="password"
            />
          </label>
          <label>
            Repeat new password
            <input
              autoComplete="new-password"
              minLength={12}
              required
              name="confirm"
              type="password"
            />
          </label>
          <button disabled={busy} className="button primary">
            Update password
          </button>
        </form>
      </details>
    </section>
  );
}
