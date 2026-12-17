"use client";

import { getAlbum, getArtist, getTrack } from "@/lib/catalog";
import { cn } from "@/lib/cn";
import { formatTime } from "@/lib/format";
import { usePlayerStore } from "@/store/playerStore";
import CoverArt from "@/components/CoverArt";

interface QueueListProps {
  limit?: number;
  className?: string;
}

/** Upcoming tracks based on queue order, shuffle order, and repeat setting. */
export default function QueueList({ limit = 5, className }: QueueListProps) {
  const currentTrackId = usePlayerStore((state) => state.currentTrackId);
  const queue = usePlayerStore((state) => state.queue);
  const queueIndex = usePlayerStore((state) => state.queueIndex);
  const shuffle = usePlayerStore((state) => state.shuffle);
  const shuffleOrder = usePlayerStore((state) => state.shuffleOrder);
  const shufflePosition = usePlayerStore((state) => state.shufflePosition);
  const repeatMode = usePlayerStore((state) => state.repeatMode);
  const playFromQueue = usePlayerStore((state) => state.playFromQueue);

  if (!currentTrackId || queue.length === 0) {
    return (
      <section aria-label="Up next" className={cn(className)}>
        <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Up next</h2>
        <p className="mt-3 text-sm text-muted">Nothing queued yet.</p>
      </section>
    );
  }

  const orderIsUsable =
    shuffle && shuffleOrder.length === queue.length && shuffleOrder[shufflePosition] === queueIndex;
  const order = orderIsUsable ? shuffleOrder : queue.map((_, index) => index);
  const position = Math.max(0, order.indexOf(queueIndex));
  const after = order.slice(position + 1);
  const wrapped = repeatMode === "all" ? order.slice(0, position) : [];
  const upcoming = [...after, ...wrapped].slice(0, limit);

  return (
    <section aria-label="Up next" className={cn(className)}>
      <h2 className="text-xs font-semibold uppercase tracking-[0.16em] text-muted">Up next</h2>
      {upcoming.length === 0 ? (
        <p className="mt-3 text-sm text-muted">End of the queue. Add a repeat mode to keep going.</p>
      ) : (
        <ol className="mt-2 space-y-1">
          {upcoming.map((queuePosition, index) => {
            const track = getTrack(queue[queuePosition]);
            if (!track) return null;
            const artist = getArtist(track.artistId);
            const album = getAlbum(track.albumId);
            return (
              <li key={`${track.id}-${queuePosition}`}>
                <button
                  type="button"
                  onClick={() => playFromQueue(queue, queuePosition)}
                  aria-label={`Play ${track.title} by ${artist?.name ?? "Unknown artist"}`}
                  className="flex min-h-14 w-full items-center gap-3 rounded-lg px-2 py-1.5 text-left transition-colors hover:bg-white/[0.06]"
                >
                  <span className="w-4 shrink-0 text-center text-xs tabular-nums text-muted">{index + 1}</span>
                  {album ? (
                    <CoverArt cover={album.cover} className="h-10 w-10 shrink-0 rounded-md" />
                  ) : (
                    <span className="h-10 w-10 shrink-0 rounded-md bg-white/10" aria-hidden="true" />
                  )}
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-sm font-semibold text-white">{track.title}</span>
                    <span className="block truncate text-xs text-muted">{artist?.name ?? "Unknown artist"}</span>
                  </span>
                  <span className="shrink-0 text-xs tabular-nums text-muted">{formatTime(track.duration)}</span>
                </button>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
