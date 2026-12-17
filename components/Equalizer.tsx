import { cn } from "@/lib/cn";

interface EqualizerProps {
  playing: boolean;
  className?: string;
}

/** Tiny animated level meter shown beside the current track. */
export default function Equalizer({ playing, className }: EqualizerProps) {
  const heights = [60, 100, 45];
  return (
    <span aria-hidden="true" className={cn("flex h-4 items-end gap-[3px]", className)}>
      {heights.map((height, index) => (
        <span
          key={index}
          className={cn("eq-bar w-[3px] origin-bottom rounded-full bg-primary", !playing && "opacity-70")}
          style={{
            height: `${height}%`,
            animationDelay: `${index * 0.16}s`,
            animationDuration: `${0.78 + index * 0.13}s`,
            animationPlayState: playing ? "running" : "paused",
          }}
        />
      ))}
    </span>
  );
}
