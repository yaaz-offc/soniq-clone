"use client";

import { useEffect, useRef } from "react";
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useStoresHydrated } from "@/hooks/useStoresHydrated";
import { useUiStore } from "@/store/uiStore";
import NowPlayingContent from "@/components/NowPlayingContent";

/**
 * Mobile: full-screen sheet. Desktop: right-side panel above the 96px player bar.
 * Opened from the mini player or the desktop player's expand button.
 */
export default function NowPlaying() {
  const isOpen = useUiStore((state) => state.isNowPlayingOpen);
  const closeNowPlaying = useUiStore((state) => state.closeNowPlaying);
  const hydrated = useStoresHydrated();
  const panelRef = useRef<HTMLDivElement>(null);
  const active = isOpen && hydrated;

  useFocusTrap(panelRef, active, closeNowPlaying);

  useEffect(() => {
    if (!isOpen) return;
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = previousOverflow;
    };
  }, [isOpen]);

  if (!active) return null;

  return (
    <div className="fixed inset-0 z-[70] md:inset-auto md:bottom-24 md:right-0 md:top-0 md:w-[400px] lg:w-[420px]">
      <div className="absolute inset-0 bg-bg md:hidden" aria-hidden="true" />
      <div
        ref={panelRef}
        role="dialog"
        aria-modal="true"
        aria-label="Now Playing"
        tabIndex={-1}
        className="animate-sheet-in relative flex h-full flex-col overflow-hidden border-white/10 bg-surface shadow-2xl shadow-black/60 md:animate-panel-in md:border-l"
      >
        <NowPlayingContent variant="panel" onClose={closeNowPlaying} />
      </div>
    </div>
  );
}
