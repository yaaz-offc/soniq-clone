"use client";

import Link from "next/link";
import { Play, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { CoverTheme } from "@/lib/types";
import CoverArt from "@/components/CoverArt";
import IconButton from "@/components/IconButton";

interface CardProps {
  href: string;
  title: string;
  subtitle: string;
  cover: CoverTheme;
  meta?: string;
  /** Play button label. Omit to render a display-only card. */
  onPlay?: () => void;
  playLabel?: string;
  /** Optional remove button, used for saved library items. */
  onRemove?: () => void;
  removeLabel?: string;
  round?: boolean;
  className?: string;
}

/** Reusable media card for playlists, albums, and artists. */
export default function Card({
  href,
  title,
  subtitle,
  cover,
  meta,
  onPlay,
  playLabel,
  onRemove,
  removeLabel,
  round = false,
  className,
}: CardProps) {
  return (
    <article
      className={cn(
        "group relative flex h-full flex-col rounded-lg bg-surface p-3 transition-colors duration-200 hover:bg-elevated",
        className,
      )}
    >
      <div className="relative">
        <Link
          href={href}
          aria-label={`Open ${title}`}
          className={cn("block rounded-lg", round && "rounded-full")}
        >
          <CoverArt
            cover={cover}
            className={cn(
              "aspect-square w-full rounded-lg shadow-lg shadow-black/25",
              round && "rounded-full ring-1 ring-white/10",
            )}
          />
        </Link>

        {onPlay ? (
          <button
            type="button"
            onClick={onPlay}
            aria-label={playLabel ?? `Play ${title}`}
            className="absolute bottom-2 right-2 z-10 flex h-11 w-11 items-center justify-center rounded-full bg-primary text-black shadow-xl shadow-black/40 transition duration-200 hover:scale-105 hover:bg-[#1ed760] md:translate-y-1 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100"
          >
            <Play className="ml-0.5 h-5 w-5" fill="currentColor" aria-hidden="true" />
          </button>
        ) : null}

        {onRemove ? (
          <IconButton
            label={removeLabel ?? `Remove ${title} from library`}
            size="sm"
            onClick={onRemove}
            className="absolute right-1 top-1 z-10 bg-black/60 text-white backdrop-blur-md hover:bg-black/80 md:opacity-0 md:group-hover:opacity-100 md:group-focus-within:opacity-100"
          >
            <X className="h-4 w-4" aria-hidden="true" />
          </IconButton>
        ) : null}
      </div>

      <div className="mt-3 min-w-0 flex-1 px-0.5">
        <Link href={href} className="flex min-h-11 min-w-0 items-center rounded-md md:min-h-0">
          <h3 className="truncate text-[15px] font-bold text-white" title={title}>
            {title}
          </h3>
        </Link>
        <p className="mt-1 line-clamp-2 min-h-10 text-[13px] leading-5 text-muted" title={subtitle}>
          {subtitle}
        </p>
        {meta ? <p className="mt-1 truncate text-xs text-muted/80">{meta}</p> : null}
      </div>
    </article>
  );
}
