"use client";

import type { CSSProperties } from "react";
import { Volume2, VolumeX } from "lucide-react";
import { cn } from "@/lib/cn";
import { usePlayerStore } from "@/store/playerStore";
import IconButton from "@/components/IconButton";

interface VolumeControlProps {
  className?: string;
  sliderClassName?: string;
}

/** Mute toggle plus volume slider. Moving the slider up from mute unmutes. */
export default function VolumeControl({ className, sliderClassName }: VolumeControlProps) {
  const volume = usePlayerStore((state) => state.volume);
  const muted = usePlayerStore((state) => state.muted);
  const setVolume = usePlayerStore((state) => state.setVolume);
  const toggleMute = usePlayerStore((state) => state.toggleMute);

  const effective = muted ? 0 : volume;
  const percent = Math.round(effective * 100);
  const audible = effective > 0;

  return (
    <div className={cn("flex items-center gap-1", className)}>
      <IconButton
        label={audible ? "Mute" : "Unmute"}
        aria-pressed={muted}
        onClick={toggleMute}
        tone="white"
        size={sliderClassName ? "md" : "sm"}
      >
        {audible ? (
          <Volume2 className="h-5 w-5" aria-hidden="true" />
        ) : (
          <VolumeX className="h-5 w-5" aria-hidden="true" />
        )}
      </IconButton>
      <input
        type="range"
        min={0}
        max={1}
        step={0.01}
        value={effective}
        onChange={(event) => setVolume(Number(event.target.value))}
        aria-label="Volume"
        aria-valuetext={`${percent}%`}
        className={cn("range-slider h-11 w-24 xl:w-28", sliderClassName)}
        style={{ "--range-progress": `${percent}%`, "--range-fill": "#ffffff" } as CSSProperties}
      />
    </div>
  );
}
