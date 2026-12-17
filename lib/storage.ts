import type { StateStorage } from "zustand/middleware";

/**
 * localStorage wrapper that never throws on corrupt data or blocked storage.
 * If a saved value is not valid JSON, remove it so the store falls back to defaults.
 */
export const safeLocalStorage: StateStorage = {
  getItem(name) {
    if (typeof window === "undefined") return null;
    try {
      const raw = window.localStorage.getItem(name);
      if (raw === null) return null;
      JSON.parse(raw);
      return raw;
    } catch {
      try {
        window.localStorage.removeItem(name);
      } catch {
        // Storage is blocked; the app still runs from in-memory defaults.
      }
      return null;
    }
  },
  setItem(name, value) {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.setItem(name, value);
    } catch {
      // Quota exceeded or storage blocked. Keep going with in-memory state.
    }
  },
  removeItem(name) {
    if (typeof window === "undefined") return;
    try {
      window.localStorage.removeItem(name);
    } catch {
      // Ignore blocked storage.
    }
  },
};
