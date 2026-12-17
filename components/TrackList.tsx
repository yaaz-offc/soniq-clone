"use client";

import { Clock } from "lucide-react";
import { cn } from "@/lib/cn";
import type { Track } from "@/lib/types";
import TrackRow, { TRACK_GRID } from "@/components/TrackRow";

interface TrackListProps {
  tracks: Track[];
  /** Ordered queue used by rows. Defaults to the order of `tracks`. */
  queue?: string[];
  onRemoveTrack?: (trackId: string) => void;
  removeLabel?: string;
  /** Accessible name for the list, e.g. "Track list for Signal Sessions". */
  label?: string;
  className?: string;
}

/** Header plus rows for a collection. Every row plays with the list order as its queue. */
export default function TrackList({
  tracks,
  queue,
  onRemoveTrack,
  removeLabel,
  label = "Track list",
  className,
}: TrackListProps) {
  if (tracks.length === 0) return null;
  const queueIds = queue ?? tracks.map((track) => track.id);

  return (
    <section aria-label={label} className={cn("rounded-xl bg-surface p-1.5 md:p-2", className)}>
      <div
        aria-hidden="true"
        className={cn(
          TRACK_GRID,
          "border-b border-white/[0.07] px-2 pb-2 pt-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-muted md:px-3",
        )}
      >
        <span className="text-center">#</span>
        <span>Title</span>
        <span className="hidden lg:block">Artist</span>
        <span className="flex justify-end">
          <Clock className="h-4 w-4" />
        </span>
        <span className="hidden lg:block" />
      </div>
      <ol className="mt-1">
        {tracks.map((track, index) => (
          <TrackRow
            key={`${track.id}-${index}`}
            track={track}
            index={index}
            queue={queueIds}
            onRemove={onRemoveTrack ? () => onRemoveTrack(track.id) : undefined}
            removeLabel={removeLabel}
          />
        ))}
      </ol>
    </section>
  );
}
