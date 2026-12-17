"use client";

import { useEffect } from "react";
import { usePlayerStore } from "@/store/playerStore";

function isTypingTarget(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  const tag = target.tagName;
  return (
    target.isContentEditable ||
    tag === "INPUT" ||
    tag === "TEXTAREA" ||
    tag === "SELECT"
  );
}

/**
 * Global shortcuts:
 *   Space              play / pause
 *   ArrowLeft/Right    seek 5 seconds
 *   Shift+Left/Right   previous / next track
 *   M                  mute / unmute
 * Shortcuts are ignored while typing in an input, textarea, select or editable element.
 */
export function useKeyboardShortcuts(): void {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.defaultPrevented || event.ctrlKey || event.metaKey || event.altKey) return;
      if (isTypingTarget(event.target)) return;

      const key = event.key;
      const player = usePlayerStore.getState();

      if (key === " " || key === "Spacebar") {
        if (event.repeat) return;
        // A focused button or link already handles Space natively. Do not toggle twice.
        const target = event.target instanceof HTMLElement ? event.target : null;
        if (target?.closest('button, a, [role="button"], [role="menuitem"], [role="tab"], [role="switch"]')) {
          return;
        }
        event.preventDefault();
        player.togglePlay();
        return;
      }

      if (key === "ArrowLeft" || key === "ArrowRight") {
        event.preventDefault();
        const direction = key === "ArrowRight" ? 1 : -1;
        if (event.shiftKey) {
          if (direction > 0) player.next();
          else player.previous();
        } else {
          player.seekBy(direction * 5);
        }
        return;
      }

      if (key.toLowerCase() === "m") {
        if (event.repeat) return;
        event.preventDefault();
        player.toggleMute();
      }
    };

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);
}
