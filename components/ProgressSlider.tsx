"use client";

import type { CSSProperties } from "react";
import { cn } from "@/lib/cn";
import { formatTime } from "@/lib/format";
import { usePlayerStore } from "@/store/playerStore";

interface ProgressSliderProps {
  className?: string;
  /** Extra classes for the range input (height, width). */
  inputClassName?: string;
  timeClassName?: string;
}

/** Progress bar with elapsed and total time. Native range input supports mouse, touch, and keyboard. */
export default function ProgressSlider({ className, inputClassName, timeClassName }: ProgressSliderProps) {
  const currentTrackId = usePlayerStore((state) => state.currentTrackId);
  const progress = usePlayerStore((state) => state.progress);
  const duration = usePlayerStore((state) => state.duration);
  const seekTo = usePlayerStore((state) => state.seekTo);

  const safeDuration = Number.isFinite(duration) && duration > 0 ? duration : 0;
  const value = Math.min(Math.max(Number.isFinite(progress) ? progress : 0, 0), safeDuration || 0);
  const percent = safeDuration > 0 ? (value / safeDuration) * 100 : 0;
  const disabled = !currentTrackId || safeDuration <= 0;

  return (
    <div className={cn("flex w-full min-w-0 items-center gap-2", className)}>
      <span className={cn("w-9 shrink-0 text-right text-[11px] tabular-nums text-muted", timeClassName)} aria-hidden="true">
        {formatTime(value)}
      </span>
      <input
        type="range"
        min={0}
        max={safeDuration || 1}
        step={0.1}
        value={value}
        disabled={disabled}
        onChange={(event) => seekTo(Number(event.target.value))}
        aria-label="Playback position"
        aria-valuetext={`${formatTime(value)} of ${formatTime(safeDuration)}`}
        className={cn("range-slider h-11 min-w-0 flex-1", inputClassName)}
        style={{ "--range-progress": `${percent}%`, "--range-fill": "#ffffff" } as CSSProperties}
      />
      <span className={cn("w-9 shrink-0 text-[11px] tabular-nums text-muted", timeClassName)} aria-hidden="true">
        {formatTime(safeDuration)}
      </span>
    </div>
  );
}
