"use client";

import { Pause, Play, Repeat, Repeat1, Shuffle, SkipBack, SkipForward } from "lucide-react";
import { cn } from "@/lib/cn";
import { usePlayerStore } from "@/store/playerStore";
import IconButton from "@/components/IconButton";

interface PlaybackControlsProps {
  /** Compact mode hides shuffle and repeat for the mobile mini player. */
  compact?: boolean;
  size?: "md" | "lg";
  className?: string;
}

/** Shuffle, previous, play/pause, next, and repeat controls shared by every player surface. */
export default function PlaybackControls({ compact = false, size = "md", className }: PlaybackControlsProps) {
  const currentTrackId = usePlayerStore((state) => state.currentTrackId);
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const queue = usePlayerStore((state) => state.queue);
  const shuffle = usePlayerStore((state) => state.shuffle);
  const repeatMode = usePlayerStore((state) => state.repeatMode);
  const togglePlay = usePlayerStore((state) => state.togglePlay);
  const next = usePlayerStore((state) => state.next);
  const previous = usePlayerStore((state) => state.previous);
  const toggleShuffle = usePlayerStore((state) => state.toggleShuffle);
  const cycleRepeat = usePlayerStore((state) => state.cycleRepeat);

  const unavailable = !currentTrackId || queue.length === 0;
  const large = size === "lg";
  const playButtonSize = large ? "h-16 w-16" : "h-12 w-12";
  const playIconSize = large ? "h-7 w-7" : "h-5 w-5";
  const skipIconSize = large ? "h-6 w-6" : "h-5 w-5";

  const shuffleLabel = shuffle ? "Turn shuffle off" : "Turn shuffle on";
  const repeatLabel =
    repeatMode === "off"
      ? "Repeat is off. Turn on repeat all"
      : repeatMode === "all"
        ? "Repeat all is on. Turn on repeat one"
        : "Repeat one is on. Turn repeat off";

  return (
    <div
      role="group"
      aria-label="Playback controls"
      className={cn("flex items-center justify-center", compact ? "gap-0.5" : "gap-1 sm:gap-2", className)}
    >
      {!compact ? (
        <IconButton
          label={shuffleLabel}
          aria-pressed={shuffle}
          active={shuffle}
          onClick={toggleShuffle}
          disabled={unavailable || queue.length < 2}
          size={large ? "lg" : "md"}
        >
          <Shuffle className="h-[18px] w-[18px]" aria-hidden="true" />
        </IconButton>
      ) : null}

      <IconButton
        label="Previous track"
        tone="white"
        onClick={previous}
        disabled={unavailable}
        size={large ? "lg" : "md"}
      >
        <SkipBack className={skipIconSize} fill="currentColor" aria-hidden="true" />
      </IconButton>

      <button
        type="button"
        onClick={togglePlay}
        disabled={unavailable}
        aria-label={isPlaying ? "Pause" : "Play"}
        className={cn(
          "mx-1 flex shrink-0 items-center justify-center rounded-full bg-white text-black shadow-lg shadow-black/25 transition duration-150 hover:scale-105 hover:bg-white active:scale-95 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100",
          playButtonSize,
        )}
      >
        {isPlaying ? (
          <Pause className={cn(playIconSize, "fill-current")} aria-hidden="true" />
        ) : (
          <Play className={cn(playIconSize, "ml-0.5 fill-current")} aria-hidden="true" />
        )}
      </button>

      <IconButton
        label="Next track"
        tone="white"
        onClick={next}
        disabled={unavailable}
        size={large ? "lg" : "md"}
      >
        <SkipForward className={skipIconSize} fill="currentColor" aria-hidden="true" />
      </IconButton>

      {!compact ? (
        <IconButton
          label={repeatLabel}
          aria-pressed={repeatMode !== "off"}
          active={repeatMode !== "off"}
          onClick={cycleRepeat}
          size={large ? "lg" : "md"}
        >
          {repeatMode === "one" ? (
            <Repeat1 className="h-[18px] w-[18px]" aria-hidden="true" />
          ) : (
            <Repeat className="h-[18px] w-[18px]" aria-hidden="true" />
          )}
        </IconButton>
      ) : null}
    </div>
  );
}
