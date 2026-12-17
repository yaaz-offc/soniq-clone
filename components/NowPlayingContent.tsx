"use client";

import Link from "next/link";
import { ChevronDown, Heart, Maximize2, Music, X } from "lucide-react";
import { useStoresHydrated } from "@/hooks/useStoresHydrated";
import { cn } from "@/lib/cn";
import { getAlbum, getArtist, getTrack } from "@/lib/catalog";
import { useLibraryStore } from "@/store/libraryStore";
import { usePlayerStore } from "@/store/playerStore";
import { useUiStore } from "@/store/uiStore";
import CoverArt from "@/components/CoverArt";
import EmptyState from "@/components/EmptyState";
import IconButton from "@/components/IconButton";
import PlaybackControls from "@/components/PlaybackControls";
import ProgressSlider from "@/components/ProgressSlider";
import QueueList from "@/components/QueueList";
import Skeleton from "@/components/Skeleton";
import VolumeControl from "@/components/VolumeControl";

interface NowPlayingContentProps {
  /** "panel" is the mobile full sheet / desktop side panel; "page" is the /now-playing route. */
  variant: "panel" | "page";
  onClose?: () => void;
}

/** Shared Now Playing surface: large art, track details, transport, volume, and up-next queue. */
export default function NowPlayingContent({ variant, onClose }: NowPlayingContentProps) {
  const hydrated = useStoresHydrated();
  const isPage = variant === "page";

  const currentTrackId = usePlayerStore((state) => state.currentTrackId);
  const track = currentTrackId ? getTrack(currentTrackId) : undefined;
  const album = track ? getAlbum(track.albumId) : undefined;
  const artist = track ? getArtist(track.artistId) : undefined;

  const likedTrackIds = useLibraryStore((state) => state.likedTrackIds);
  const toggleLikedTrack = useLibraryStore((state) => state.toggleLikedTrack);
  const addToast = useUiStore((state) => state.addToast);

  const panelHeader = !isPage ? (
    <div className="flex shrink-0 items-center justify-between px-4 pb-1 pt-[max(env(safe-area-inset-top),8px)] md:px-5 md:pt-3">
      <span className="w-11" aria-hidden="true" />
      <div className="flex flex-col items-center gap-1.5">
        <span className="h-1 w-10 rounded-full bg-white/25 md:hidden" aria-hidden="true" />
        <p className="text-[11px] font-semibold uppercase tracking-[0.2em] text-muted">Now Playing</p>
      </div>
      <div className="flex items-center">
        <Link
          href="/now-playing"
          aria-label="Open full Now Playing view"
          title="Open full Now Playing view"
          className="hidden h-11 w-11 items-center justify-center rounded-full text-muted transition-colors hover:bg-white/10 hover:text-white md:inline-flex"
        >
          <Maximize2 className="h-[18px] w-[18px]" aria-hidden="true" />
        </Link>
        <IconButton label="Close Now Playing" onClick={onClose}>
          <ChevronDown className="h-6 w-6 md:hidden" aria-hidden="true" />
          <X className="hidden h-5 w-5 md:block" aria-hidden="true" />
        </IconButton>
      </div>
    </div>
  ) : null;

  if (!hydrated) {
    return (
      <div className="flex h-full flex-col">
        {panelHeader}
        <div className="flex-1 space-y-5 px-5 pb-6 md:px-7" aria-hidden="true">
          <Skeleton className="mx-auto aspect-square w-full max-w-[320px] rounded-2xl" />
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-4 w-1/3" />
          <Skeleton className="h-11 w-full rounded-full" />
          <Skeleton className="mx-auto h-14 w-56 rounded-full" />
        </div>
      </div>
    );
  }

  if (!track || !album) {
    return (
      <div className="flex h-full flex-col">
        {panelHeader}
        <div className="flex flex-1 items-center justify-center p-6">
          <EmptyState
            icon={Music}
            title="Nothing playing"
            description="Pick a track from Home, Search, or Your Library and it will show up here."
            action={isPage ? { label: "Browse music", href: "/" } : onClose ? { label: "Close", onClick: onClose } : undefined}
            className="w-full border-0 bg-transparent"
          />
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

  return (
    <div className="flex h-full min-h-0 flex-col">
      {panelHeader}

      <div
        className={cn(
          "min-h-0 flex-1 overflow-y-auto",
          isPage ? "pb-2 md:overflow-visible" : "overflow-x-hidden px-5 pb-8 md:px-7",
        )}
      >
        <div
          className={cn(
            isPage
              ? "grid gap-8 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.1fr)] lg:items-start lg:gap-12"
              : "flex flex-col",
          )}
        >
          <div className={cn("relative mx-auto w-full", isPage ? "max-w-[420px]" : "max-w-[320px] lg:max-w-[292px]")}>
            <div
              aria-hidden="true"
              className="absolute -inset-8 -z-10 rounded-full opacity-55 blur-3xl"
              style={{
                background: `radial-gradient(circle at 35% 35%, ${album.cover.from}, ${album.cover.via} 45%, transparent 74%)`,
              }}
            />
            <CoverArt
              cover={album.cover}
              alt={`Cover art for ${album.title}`}
              className="aspect-square w-full rounded-2xl shadow-2xl shadow-black/50 ring-1 ring-white/10"
            />
          </div>

          <div className={cn("min-w-0", isPage ? "pt-1" : "mt-6 md:mt-7")}>
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <Link
                  href={`/album/${album.id}`}
                  title={track.title}
                  className="line-clamp-2 min-h-11 rounded text-2xl font-extrabold leading-tight tracking-tight text-white hover:underline md:text-[28px]"
                >
                  {track.title}
                </Link>
                <p className="mt-1.5 truncate text-base text-muted">{artist?.name ?? "Unknown artist"}</p>
              </div>
              <IconButton
                label={liked ? `Unlike ${track.title}` : `Like ${track.title}`}
                active={liked}
                aria-pressed={liked}
                onClick={handleLike}
                size="lg"
              >
                <Heart className={cn("h-6 w-6", liked && "fill-current")} aria-hidden="true" />
              </IconButton>
            </div>

            <p className="mt-0.5 flex min-w-0 flex-wrap items-center gap-x-1.5 text-xs text-muted">
              <span>From</span>
              <Link
                href={`/album/${album.id}`}
                className="inline-flex min-h-11 min-w-0 max-w-full items-center truncate rounded font-semibold text-white/85 hover:text-white hover:underline"
              >
                <span className="truncate">{album.title}</span>
              </Link>
              <span>· {album.year}</span>
            </p>

            <ProgressSlider className="mt-5" />

            <PlaybackControls size="lg" className="mt-2" />

            <div className="mx-auto mt-2 flex max-w-[300px] items-center">
              <VolumeControl className="w-full justify-center" sliderClassName="flex-1" />
            </div>

            <QueueList limit={5} className="mt-6 border-t border-white/10 pt-5" />
          </div>
        </div>
      </div>
    </div>
  );
}
