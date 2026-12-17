"use client";

import { Heart, Play } from "lucide-react";
import { cn } from "@/lib/cn";
import { getArtist } from "@/lib/catalog";
import { formatTime } from "@/lib/format";
import type { Track } from "@/lib/types";
import { useLibraryStore } from "@/store/libraryStore";
import { usePlayerStore } from "@/store/playerStore";
import { useUiStore } from "@/store/uiStore";
import Equalizer from "@/components/Equalizer";
import IconButton from "@/components/IconButton";
import TrackMenu from "@/components/TrackMenu";

/** Shared column template for the track list header and rows. */
export const TRACK_GRID =
  "grid grid-cols-[24px_minmax(0,1fr)_40px_88px] items-center gap-x-2 lg:grid-cols-[32px_minmax(0,5fr)_minmax(0,3fr)_56px_88px] lg:gap-x-4";

interface TrackRowProps {
  track: Track;
  /** Zero-based index in the queue/list. */
  index: number;
  /** Ordered ids for the list that owns this row. Clicking the row plays with this queue. */
  queue: string[];
  onRemove?: () => void;
  removeLabel?: string;
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((value, i) => value === b[i]);
}

/** One row in a track list. The whole row is a play target; heart and menu are separate buttons. */
export default function TrackRow({ track, index, queue, onRemove, removeLabel }: TrackRowProps) {
  const artistName = getArtist(track.artistId)?.name ?? "Unknown artist";

  const currentTrackId = usePlayerStore((state) => state.currentTrackId);
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const playerQueue = usePlayerStore((state) => state.queue);
  const playFromQueue = usePlayerStore((state) => state.playFromQueue);
  const togglePlay = usePlayerStore((state) => state.togglePlay);

  const likedTrackIds = useLibraryStore((state) => state.likedTrackIds);
  const toggleLikedTrack = useLibraryStore((state) => state.toggleLikedTrack);
  const addToast = useUiStore((state) => state.addToast);

  const liked = likedTrackIds.includes(track.id);
  const isCurrent = currentTrackId === track.id;
  const activeHere = isCurrent && arraysEqual(queue, playerQueue);

  const handlePlay = () => {
    if (activeHere) {
      togglePlay();
      return;
    }
    const startIndex = queue[index] === track.id ? index : queue.indexOf(track.id);
    if (startIndex >= 0) playFromQueue(queue, startIndex);
    else playFromQueue([track.id], 0);
  };

  const handleLike = () => {
    const nowLiked = toggleLikedTrack(track.id);
    addToast(
      nowLiked ? `Added "${track.title}" to Liked Tracks` : `Removed "${track.title}" from Liked Tracks`,
      nowLiked ? "success" : "info",
    );
  };

  const playLabel =
    activeHere && isPlaying ? `Pause ${track.title} by ${artistName}` : `Play ${track.title} by ${artistName}`;

  return (
    <li
      className={cn(
        "group relative rounded-lg transition-colors duration-150",
        isCurrent ? "bg-white/[0.06]" : "hover:bg-white/[0.07]",
      )}
    >
      <button
        type="button"
        onClick={handlePlay}
        aria-label={playLabel}
        aria-current={isCurrent ? "true" : undefined}
        className="absolute inset-0 z-0 cursor-pointer rounded-lg focus-visible:outline-offset-[-3px]"
      />

      <div className={cn(TRACK_GRID, "pointer-events-none relative z-0 px-2 py-2.5 md:px-3")}>
        <div className="relative flex h-8 w-6 items-center justify-center text-sm tabular-nums text-muted">
          <span className={cn("transition-opacity", isCurrent ? "opacity-0" : "group-hover:opacity-0")}>
            {index + 1}
          </span>
          {isCurrent ? (
            <span className="absolute inset-0 flex items-center justify-center">
              <Equalizer playing={isPlaying} />
            </span>
          ) : (
            <Play
              className="absolute h-4 w-4 text-white opacity-0 transition-opacity group-hover:opacity-100"
              fill="currentColor"
              aria-hidden="true"
            />
          )}
        </div>

        <div className="min-w-0">
          <p
            className={cn("truncate text-[15px] font-semibold", isCurrent ? "text-primary" : "text-white")}
            title={track.title}
          >
            {track.title}
          </p>
          <p className="truncate text-[13px] text-muted lg:hidden">{artistName}</p>
        </div>

        <p className="hidden truncate text-sm text-muted lg:block" title={artistName}>
          {artistName}
        </p>

        <p className="text-right text-[13px] tabular-nums text-muted">{formatTime(track.duration)}</p>

        <span className="hidden lg:block" aria-hidden="true" />
      </div>

      <div className="absolute right-2 top-1/2 z-10 flex -translate-y-1/2 items-center md:right-3">
        <IconButton
          label={liked ? `Unlike ${track.title}` : `Like ${track.title}`}
          size="sm"
          active={liked}
          aria-pressed={liked}
          onClick={handleLike}
        >
          <Heart className="h-[18px] w-[18px]" fill={liked ? "currentColor" : "none"} aria-hidden="true" />
        </IconButton>
        <TrackMenu track={track} onRemove={onRemove} removeLabel={removeLabel} />
      </div>
    </li>
  );
}
