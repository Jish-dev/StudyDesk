import axios from "axios";
export const base = (import.meta.env.VITE_API_URL || "/api/v1").replace(
  /\/$/,
  "",
);
export const api = axios.create({
  baseURL: base,
  withCredentials: true,
  headers: { "X-StudyDesk": "1" },
  timeout: 45000,
});
export type Profile = {
  id: string;
  name: string;
  email: string;
  papers: boolean;
};
export function message(e: unknown) {
  if (axios.isAxiosError(e))
    return String(
      e.response?.data?.error ||
        "Cannot reach the StudyDesk server. Please try again.",
    );
  return e instanceof Error ? e.message : "Please try again.";
}
export function bindAccount(p: Profile | null) {
  if (p) api.defaults.headers.common["X-StudyDesk-User"] = p.id;
  else delete api.defaults.headers.common["X-StudyDesk-User"];
}
export const changed = "study-account-changed";
export function announce() {
  try {
    localStorage.setItem(changed, crypto.randomUUID());
  } catch {
    /* API requests still check the active account. */
  }
}
