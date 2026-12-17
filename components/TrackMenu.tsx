"use client";

import { useEffect, useId, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { createPortal } from "react-dom";
import { Check, MoreHorizontal, Plus, Trash2 } from "lucide-react";
import type { Track, UserPlaylist } from "@/lib/types";
import { useLibraryStore } from "@/store/libraryStore";
import { useUiStore } from "@/store/uiStore";
import CoverArt from "@/components/CoverArt";
import IconButton from "@/components/IconButton";

interface TrackMenuProps {
  track: Track;
  /** When set, a "remove from playlist" action is shown. */
  onRemove?: () => void;
  removeLabel?: string;
}

interface MenuPosition {
  left: number;
  top?: number;
  bottom?: number;
  width: number;
  maxHeight: number;
}

const itemClasses =
  "flex min-h-11 w-full items-center gap-3 rounded-lg px-2.5 py-1.5 text-left text-sm text-white transition-colors hover:bg-white/10 focus-visible:bg-white/10";

/** Overflow menu on a track row: add to a user playlist, create one, or remove from this playlist. */
export default function TrackMenu({ track, onRemove, removeLabel = "Remove from this playlist" }: TrackMenuProps) {
  const [open, setOpen] = useState(false);
  const [position, setPosition] = useState<MenuPosition | null>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const menuId = useId();

  const userPlaylists = useLibraryStore((state) => state.userPlaylists);
  const addTrackToPlaylist = useLibraryStore((state) => state.addTrackToPlaylist);
  const addToast = useUiStore((state) => state.addToast);
  const openCreatePlaylist = useUiStore((state) => state.openCreatePlaylist);

  const closeMenu = (restoreFocus = false) => {
    setOpen(false);
    if (restoreFocus) {
      window.setTimeout(() => triggerRef.current?.focus({ preventScroll: true }), 0);
    }
  };

  const toggleMenu = () => {
    if (open) {
      closeMenu();
      return;
    }
    const trigger = triggerRef.current;
    if (!trigger) return;
    const rect = trigger.getBoundingClientRect();
    const width = Math.min(288, window.innerWidth - 16);
    const left = Math.min(window.innerWidth - width - 8, Math.max(8, rect.right - width));
    const spaceBelow = window.innerHeight - rect.bottom;
    const spaceAbove = rect.top;
    const openUp = spaceBelow < 380 && spaceAbove > spaceBelow;
    const maxHeight = Math.max(180, Math.min(420, (openUp ? spaceAbove : spaceBelow) - 16));

    setPosition(
      openUp
        ? { left, bottom: window.innerHeight - rect.top + 8, width, maxHeight }
        : { left, top: rect.bottom + 8, width, maxHeight },
    );
    setOpen(true);
  };

  useEffect(() => {
    if (!open) return;
    const menu = menuRef.current;
    const firstItem = menu?.querySelector<HTMLElement>('[role="menuitem"]');
    firstItem?.focus({ preventScroll: true });

    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node;
      if (menu?.contains(target) || triggerRef.current?.contains(target)) return;
      setOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      event.stopPropagation();
      closeMenu(true);
    };
    const onViewportChange = () => setOpen(false);

    window.addEventListener("pointerdown", onPointerDown, true);
    document.addEventListener("keydown", onKeyDown, true);
    window.addEventListener("resize", onViewportChange);
    window.addEventListener("scroll", onViewportChange, true);
    return () => {
      window.removeEventListener("pointerdown", onPointerDown, true);
      document.removeEventListener("keydown", onKeyDown, true);
      window.removeEventListener("resize", onViewportChange);
      window.removeEventListener("scroll", onViewportChange, true);
    };
  }, [open]);

  const onMenuKeyDown = (event: ReactKeyboardEvent<HTMLDivElement>) => {
    if (!["ArrowDown", "ArrowUp", "Home", "End"].includes(event.key)) return;
    const items = Array.from(menuRef.current?.querySelectorAll<HTMLElement>('[role="menuitem"]') ?? []);
    if (items.length === 0) return;
    event.preventDefault();
    const currentIndex = items.indexOf(document.activeElement as HTMLElement);
    let nextIndex = 0;
    if (event.key === "ArrowDown") nextIndex = (currentIndex + 1 + items.length) % items.length;
    else if (event.key === "ArrowUp") nextIndex = (currentIndex - 1 + items.length) % items.length;
    else if (event.key === "End") nextIndex = items.length - 1;
    items[nextIndex]?.focus();
  };

  const handleAdd = (playlist: UserPlaylist) => {
    const result = addTrackToPlaylist(playlist.id, track.id);
    if (result === "added") {
      addToast(`Added "${track.title}" to "${playlist.name}"`, "success");
    } else if (result === "exists") {
      addToast(`"${track.title}" is already in "${playlist.name}"`, "info");
    } else {
      addToast(`Could not add "${track.title}" to that playlist.`, "error");
    }
    closeMenu(true);
  };

  const handleNewPlaylist = () => {
    setOpen(false);
    openCreatePlaylist(track.id);
  };

  const handleRemove = () => {
    closeMenu(true);
    onRemove?.();
  };

  const trackLabel = `Playlist options for ${track.title}`;

  return (
    <>
      <IconButton
        ref={triggerRef}
        label={`More options for ${track.title}`}
        size="sm"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={toggleMenu}
      >
        <MoreHorizontal className="h-5 w-5" aria-hidden="true" />
      </IconButton>

      {open && position
        ? createPortal(
            <div
              ref={menuRef}
              id={menuId}
              role="menu"
              aria-label={trackLabel}
              onKeyDown={onMenuKeyDown}
              style={{
                left: position.left,
                top: position.top,
                bottom: position.bottom,
                width: position.width,
                maxHeight: position.maxHeight,
              }}
              className="animate-menu-in fixed z-[85] overflow-y-auto rounded-xl border border-white/10 bg-elevated p-1.5 text-white shadow-2xl shadow-black/60"
            >
              <p className="px-3 pb-1 pt-2 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted">
                Add to playlist
              </p>

              {userPlaylists.length === 0 ? (
                <p className="px-3 py-2 text-sm text-muted">No playlists yet. Make your first one below.</p>
              ) : (
                <div role="none">
                  {userPlaylists.map((playlist) => {
                    const alreadyAdded = playlist.trackIds.includes(track.id);
                    return (
                      <button
                        key={playlist.id}
                        type="button"
                        role="menuitem"
                        onClick={() => handleAdd(playlist)}
                        className={itemClasses}
                      >
                        <CoverArt cover={playlist.cover} className="h-8 w-8 shrink-0 rounded-md" />
                        <span className="min-w-0 flex-1 truncate">{playlist.name}</span>
                        {alreadyAdded ? (
                          <>
                            <Check className="h-4 w-4 shrink-0 text-primary" aria-hidden="true" />
                            <span className="sr-only">(already added)</span>
                          </>
                        ) : null}
                      </button>
                    );
                  })}
                </div>
              )}

              <button type="button" role="menuitem" onClick={handleNewPlaylist} className={itemClasses}>
                <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/10">
                  <Plus className="h-4 w-4" aria-hidden="true" />
                </span>
                <span className="truncate">New playlist</span>
              </button>

              {onRemove ? (
                <>
                  <div className="my-1.5 border-t border-white/10" role="separator" />
                  <button type="button" role="menuitem" onClick={handleRemove} className={itemClasses}>
                    <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md bg-white/10">
                      <Trash2 className="h-4 w-4" aria-hidden="true" />
                    </span>
                    <span className="truncate">{removeLabel}</span>
                  </button>
                </>
              ) : null}
            </div>,
            document.body,
          )
        : null}
    </>
  );
}
