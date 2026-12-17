"use client";

import { useEffect, useState, type FormEvent } from "react";
import { Plus } from "lucide-react";
import { cn } from "@/lib/cn";
import { getTrack } from "@/lib/catalog";
import { useLibraryStore } from "@/store/libraryStore";
import { useUiStore } from "@/store/uiStore";
import Modal from "@/components/Modal";

/** Name prompt for a new user playlist. Opened from the library, sidebar, or a track menu. */
export default function CreatePlaylistModal() {
  const open = useUiStore((state) => state.createPlaylistModalOpen);
  const pendingTrackId = useUiStore((state) => state.pendingTrackId);
  const closeCreatePlaylist = useUiStore((state) => state.closeCreatePlaylist);
  const setLibraryTab = useUiStore((state) => state.setLibraryTab);
  const addToast = useUiStore((state) => state.addToast);
  const createPlaylist = useLibraryStore((state) => state.createPlaylist);

  const [name, setName] = useState("");
  const [error, setError] = useState("");

  const pendingTrack = pendingTrackId ? getTrack(pendingTrackId) : undefined;

  useEffect(() => {
    if (open) {
      setName("");
      setError("");
    }
  }, [open]);

  const handleSubmit = (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setError("Give your playlist a name.");
      return;
    }
    if (trimmed.length > 60) {
      setError("Use 60 characters or fewer.");
      return;
    }
    const id = createPlaylist(trimmed, pendingTrackId ?? undefined);
    if (!id) {
      setError("Could not create the playlist. Try another name.");
      return;
    }
    // Show the new playlist immediately if the user is (or goes) to Your Library.
    setLibraryTab("playlists");
    closeCreatePlaylist();
    addToast(
      pendingTrack
        ? `Created "${trimmed}" with "${pendingTrack.title}"`
        : `Created playlist "${trimmed}"`,
      "success",
    );
  };

  return (
    <Modal
      open={open}
      onClose={closeCreatePlaylist}
      title="Create playlist"
      description={
        pendingTrack
          ? `Start with "${pendingTrack.title}". You can add more tracks from any track menu.`
          : "Name it, then add tracks from the menu on any track row."
      }
    >
      <form onSubmit={handleSubmit} noValidate className="mt-2">
        <label htmlFor="new-playlist-name" className="block text-sm font-semibold text-white">
          Playlist name
        </label>
        <input
          id="new-playlist-name"
          data-autofocus
          type="text"
          value={name}
          onChange={(event) => {
            setName(event.target.value);
            if (error) setError("");
          }}
          maxLength={60}
          placeholder="Late night kitchen"
          autoComplete="off"
          aria-invalid={error ? "true" : undefined}
          aria-describedby={error ? "new-playlist-error" : "new-playlist-hint"}
          className={cn(
            "mt-2 h-12 w-full rounded-lg border bg-elevated px-4 text-base text-white placeholder:text-muted transition-colors",
            error ? "border-[#FF9B9B]" : "border-white/10 hover:border-white/25 focus:border-white/60",
          )}
        />
        {error ? (
          <p id="new-playlist-error" role="alert" className="mt-2 text-sm text-[#FFB4B4]">
            {error}
          </p>
        ) : (
          <p id="new-playlist-hint" className="mt-2 text-xs text-muted">
            Up to 60 characters.
          </p>
        )}

        <div className="mt-5 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
          <button
            type="button"
            onClick={closeCreatePlaylist}
            className="inline-flex h-11 items-center justify-center rounded-full bg-elevated px-5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
          >
            Cancel
          </button>
          <button
            type="submit"
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-black transition-colors hover:bg-[#1ed760]"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            Create playlist
          </button>
        </div>
      </form>
    </Modal>
  );
}
