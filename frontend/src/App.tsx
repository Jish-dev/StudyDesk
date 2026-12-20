import { useEffect, useState, lazy, Suspense } from "react";
import { Navigate, Route, Routes, useNavigate } from "react-router-dom";
import { Toaster, toast } from "react-hot-toast";
import axios from "axios";
import { Access } from "./pages/access";
import { AccountContext } from "./components/account";
import {
  api,
  message,
  bindAccount,
  announce,
  changed,
  type Profile,
} from "./services/api";
const StudyDesk = lazy(() => import("./studydesk"));
const loading = <main className="sd-login">Loading StudyDesk…</main>;
export default function App() {
  const [user, setUser] = useState<Profile | null>(null),
    [ready, setReady] = useState(false),
    [open, setOpen] = useState(false),
    [error, setError] = useState("");
  const navigate = useNavigate();
  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const options = await api.get("/auth/options");
        if (!active) return;
        setOpen(options.data.register);
        const result = await api.get("/auth/me", {
          validateStatus: (status) => status === 401 || status === 200,
        });
        if (!active) return;
        const profile = result.data.data || null;
        bindAccount(profile);
        setUser(profile);
      } catch (e) {
        if (active) setError(message(e));
      } finally {
        if (active) setReady(true);
      }
    }
    void load();
    function refresh(e: StorageEvent) {
      if (e.key === changed) location.reload();
    }
    window.addEventListener("storage", refresh);
    return () => {
      active = false;
      window.removeEventListener("storage", refresh);
    };
  }, []);
  function enter(p: Profile) {
    bindAccount(p);
    setUser(p);
    announce();
    navigate("/", { replace: true });
  }
  async function signOut() {
    try {
      await api.post("/auth/logout", {});
    } catch (err) {
      if (!axios.isAxiosError(err) || err.response?.status !== 401) {
        toast.error(message(err));
        return;
      }
    }
    bindAccount(null);
    setUser(null);
    announce();
    document.documentElement.dataset.theme = "light";
    navigate("/login", { replace: true });
  }
  if (!ready) return loading;
  if (error)
    return (
      <main className="sd-login">
        <div className="panel sd-access">
          <h1>Connection problem</h1>
          <p role="alert">{error}</p>
          <button className="button primary" onClick={() => location.reload()}>
            Retry
          </button>
        </div>
      </main>
    );
  return (
    <>
      <Toaster position="bottom-center" />
      <Suspense fallback={loading}>
        <Routes>
          <Route
            path="/login"
            element={
              user ? (
                <Navigate to="/" replace />
              ) : (
                <Access
                  key="login"
                  signup={false}
                  open={open}
                  onEnter={enter}
                />
              )
            }
          />
          <Route
            path="/register"
            element={
              user || !open ? (
                <Navigate to={user ? "/" : "/login"} replace />
              ) : (
                <Access key="register" signup open onEnter={enter} />
              )
            }
          />
          <Route
            path="*"
            element={
              user ? (
                <AccountContext.Provider value={{ user, signOut }}>
                  <StudyDesk key={user.id} />
                </AccountContext.Provider>
              ) : (
                <Navigate to="/login" replace />
              )
            }
          />
        </Routes>
      </Suspense>
    </>
  );
}
