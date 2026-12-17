"use client";

import { useEffect, useState } from "react";
import { useLibraryStore } from "@/store/libraryStore";
import { usePlayerStore } from "@/store/playerStore";

/**
 * True after both localStorage stores finish rehydrating on the client.
 * Gating on this keeps server HTML and the first client render identical.
 */
export function useStoresHydrated(): boolean {
  const [hydrated, setHydrated] = useState(false);

  useEffect(() => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      if (usePlayerStore.persist.hasHydrated() && useLibraryStore.persist.hasHydrated()) {
        settled = true;
        setHydrated(true);
      }
    };
    const unsubPlayer = usePlayerStore.persist.onFinishHydration(finish);
    const unsubLibrary = useLibraryStore.persist.onFinishHydration(finish);
    finish();
    // Safety net so a blocked storage backend can never hold the UI in a loading state.
    const fallback = window.setTimeout(() => {
      if (!settled) {
        settled = true;
        setHydrated(true);
      }
    }, 1000);
    return () => {
      window.clearTimeout(fallback);
      unsubPlayer();
      unsubLibrary();
    };
  }, []);

  return hydrated;
}
