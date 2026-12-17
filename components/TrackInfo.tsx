"use client";

import Link from "next/link";
import { Heart, Music } from "lucide-react";
import { cn } from "@/lib/cn";
import { getAlbum, getArtist, getTrack } from "@/lib/catalog";
import { useLibraryStore } from "@/store/libraryStore";
import { usePlayerStore } from "@/store/playerStore";
import { useUiStore } from "@/store/uiStore";
import CoverArt from "@/components/CoverArt";
import IconButton from "@/components/IconButton";

interface TrackInfoProps {
  variant: "bar" | "mini";
  /** Only used by the mini player: opens the Now Playing sheet. */
  onOpen?: () => void;
  className?: string;
}

/** Cover, title, artist, and like button for the current track. */
export default function TrackInfo({ variant, onOpen, className }: TrackInfoProps) {
  const currentTrackId = usePlayerStore((state) => state.currentTrackId);
  const track = currentTrackId ? getTrack(currentTrackId) : undefined;
  const album = track ? getAlbum(track.albumId) : undefined;
  const artist = track ? getArtist(track.artistId) : undefined;

  const likedTrackIds = useLibraryStore((state) => state.likedTrackIds);
  const toggleLikedTrack = useLibraryStore((state) => state.toggleLikedTrack);
  const addToast = useUiStore((state) => state.addToast);

  if (!track) {
    if (variant === "mini") {
      return (
        <button
          type="button"
          onClick={onOpen}
          aria-label="Open Now Playing. Nothing is playing"
          className={cn("flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg text-left", className)}
        >
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-white/10 text-muted">
            <Music className="h-5 w-5" aria-hidden="true" />
          </span>
          <span className="min-w-0 flex-1">
            <span className="block truncate text-sm font-semibold text-white">Nothing playing</span>
            <span className="block truncate text-xs text-muted">Pick a track to begin</span>
          </span>
        </button>
      );
    }
    return (
      <div className={cn("flex min-w-0 items-center gap-3", className)}>
        <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-lg bg-white/10 text-muted">
          <Music className="h-5 w-5" aria-hidden="true" />
        </span>
        <div className="min-w-0">
          <p className="truncate text-sm font-semibold text-white">Nothing playing</p>
          <p className="truncate text-xs text-muted">Pick a track to begin</p>
        </div>
      </div>
    );
  }

  const liked = likedTrackIds.includes(track.id);

  const handleLike = () => {
    const nowLiked = toggleLikedTrack(track.id);
    addToast(
      nowLiked ? `Added "${track.title}" to Liked Tracks` : `Removed "${track.title}" from Liked Tracks`,
      nowLiked ? "success" : "info",
    );
  };

  if (variant === "mini") {
    return (
      <button
        type="button"
        onClick={onOpen}
        aria-label={`Open Now Playing for ${track.title} by ${artist?.name ?? "Unknown artist"}`}
        className={cn("flex min-h-11 min-w-0 flex-1 items-center gap-3 rounded-lg text-left", className)}
      >
        <CoverArt cover={album?.cover ?? artist?.cover ?? { variant: "prism", from: "#2E6BFF", via: "#7C4DFF", to: "#1B0F4A" }} className="h-11 w-11 shrink-0 rounded-lg" />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-semibold text-white">{track.title}</span>
          <span className="block truncate text-xs text-muted">{artist?.name ?? "Unknown artist"}</span>
        </span>
      </button>
    );
  }

  return (
    <div className={cn("flex min-w-0 items-center gap-3", className)}>
      <Link
        href={`/album/${track.albumId}`}
        aria-label={`Open album ${album?.title ?? "for this track"}`}
        className="shrink-0 rounded-lg"
      >
        <CoverArt
          cover={album?.cover ?? artist?.cover ?? { variant: "prism", from: "#2E6BFF", via: "#7C4DFF", to: "#1B0F4A" }}
          className="h-14 w-14 rounded-lg shadow-lg shadow-black/30"
        />
      </Link>
      <div className="min-w-0 flex-1">
        <Link
          href={`/album/${track.albumId}`}
          className="block truncate rounded text-sm font-semibold text-white hover:underline"
          title={track.title}
        >
          {track.title}
        </Link>
        <Link
          href={`/album/${track.albumId}`}
          className="block truncate rounded text-xs text-muted hover:text-white hover:underline"
          title={artist?.name ?? "Unknown artist"}
        >
          {artist?.name ?? "Unknown artist"}
        </Link>
      </div>
      <IconButton
        label={liked ? `Unlike ${track.title}` : `Like ${track.title}`}
        size="sm"
        active={liked}
        aria-pressed={liked}
        onClick={handleLike}
      >
        <Heart className="h-[18px] w-[18px]" fill={liked ? "currentColor" : "none"} aria-hidden="true" />
      </IconButton>
    </div>
  );
}
