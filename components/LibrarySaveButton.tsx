"use client";

import { Bookmark, BookmarkCheck } from "lucide-react";
import { cn } from "@/lib/cn";
import { getAlbum, getPlaylist } from "@/lib/catalog";
import { useLibraryStore } from "@/store/libraryStore";
import { useUiStore } from "@/store/uiStore";

interface LibrarySaveButtonProps {
  kind: "playlist" | "album";
  id: string;
  className?: string;
}

/** Toggle that saves or removes a catalog playlist or album from the library. */
export default function LibrarySaveButton({ kind, id, className }: LibrarySaveButtonProps) {
  const savedPlaylistIds = useLibraryStore((state) => state.savedPlaylistIds);
  const savedAlbumIds = useLibraryStore((state) => state.savedAlbumIds);
  const toggleSavedPlaylist = useLibraryStore((state) => state.toggleSavedPlaylist);
  const toggleSavedAlbum = useLibraryStore((state) => state.toggleSavedAlbum);
  const addToast = useUiStore((state) => state.addToast);

  const saved = kind === "playlist" ? savedPlaylistIds.includes(id) : savedAlbumIds.includes(id);
  const title = kind === "playlist" ? getPlaylist(id)?.title : getAlbum(id)?.title;

  const handleClick = () => {
    const nowSaved = kind === "playlist" ? toggleSavedPlaylist(id) : toggleSavedAlbum(id);
    const label = title ?? (kind === "playlist" ? "playlist" : "album");
    addToast(
      nowSaved ? `Saved "${label}" to Your Library` : `Removed "${label}" from Your Library`,
      nowSaved ? "success" : "info",
    );
  };

  return (
    <button
      type="button"
      onClick={handleClick}
      aria-pressed={saved}
      aria-label={
        saved
          ? `Remove ${title ?? kind} from Your Library`
          : `Save ${title ?? kind} to Your Library`
      }
      className={cn(
        "inline-flex h-11 items-center gap-2 rounded-full border px-4 text-sm font-semibold transition-colors",
        saved
          ? "border-primary/50 bg-primary/10 text-primary hover:bg-primary/15"
          : "border-white/15 text-white hover:border-white/40 hover:bg-white/[0.06]",
        className,
      )}
    >
      {saved ? (
        <BookmarkCheck className="h-[18px] w-[18px]" aria-hidden="true" />
      ) : (
        <Bookmark className="h-[18px] w-[18px]" aria-hidden="true" />
      )}
      {saved ? "Saved" : "Save"}
    </button>
  );
}
