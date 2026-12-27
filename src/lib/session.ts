import { useMutation, useQuery } from "convex/react";
import type { FunctionReturnType } from "convex/server";
import { useSyncExternalStore } from "react";
import type { CityId, Role } from "../../shared/catalog";
import { api } from "../../convex/_generated/api";

export type Mode = "real" | "demo";
export type Me = NonNullable<FunctionReturnType<typeof api.profiles.me>>;

// Two keys, so trying the demo never touches the real profile.
const TOKEN_KEYS: Record<Mode, string> = { real: "mylocal.token.real", demo: "mylocal.token.demo" };
const MODE_KEY = "mylocal.mode";

const listeners = new Set<() => void>();
const notify = () => listeners.forEach((listener) => listener());

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => listeners.delete(listener);
}

function getMode(): Mode {
  return localStorage.getItem(MODE_KEY) === "demo" ? "demo" : "real";
}

const getToken = () => localStorage.getItem(TOKEN_KEYS[getMode()]);

function newToken(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  return [...bytes].map((byte) => byte.toString(16).padStart(2, "0")).join("");
}

export function setMode(mode: Mode) {
  localStorage.setItem(MODE_KEY, mode);
  notify();
}

/** The key of the real person, with or without a profile, created the first time it is needed. */
export function ensureRealToken(): string {
  const token = localStorage.getItem(TOKEN_KEYS.real) ?? newToken();
  localStorage.setItem(TOKEN_KEYS.real, token);
  setMode("real");
  return token;
}

export function forgetToken() {
  localStorage.removeItem(TOKEN_KEYS[getMode()]);
  notify();
}

export function useSession() {
  const token = useSyncExternalStore(subscribe, getToken);
  const mode = useSyncExternalStore(subscribe, getMode);
  const found = useQuery(api.profiles.me, token ? { token } : "skip");
  const startOnServer = useMutation(api.demo.start);
  const deleteMe = useMutation(api.profiles.deleteMe);
  // undefined means "still loading": nobody should be redirected yet.
  const me = token ? found : null;

  /** A phone that was already in a demo leaves nobody behind in the old one. */
  async function startDemo(role: Role, where: { cityId?: CityId; worldId?: string } = {}) {
    const demoToken = newToken();
    await startOnServer({ token: demoToken, role, ...where });
    const oldToken = localStorage.getItem(TOKEN_KEYS.demo);
    localStorage.setItem(TOKEN_KEYS.demo, demoToken);
    setMode("demo");
    if (oldToken) void deleteMe({ token: oldToken }).catch(() => undefined); // It may be gone already.
  }

  function exitDemo() {
    localStorage.removeItem(TOKEN_KEYS.demo);
    setMode("real");
  }

  async function resetDemo() {
    if (me) await startDemo(me.stay.role, { cityId: me.stay.cityId });
  }

  async function deleteEverything() {
    await deleteMe({ token: token! });
    if (mode === "demo") exitDemo();
    else forgetToken();
  }

  return { token, mode, me, startDemo, exitDemo, resetDemo, deleteEverything };
}
