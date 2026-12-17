"use client";

import { Maximize2 } from "lucide-react";
import { useStoresHydrated } from "@/hooks/useStoresHydrated";
import { usePlayerStore } from "@/store/playerStore";
import { useUiStore } from "@/store/uiStore";
import IconButton from "@/components/IconButton";
import PlaybackControls from "@/components/PlaybackControls";
import ProgressSlider from "@/components/ProgressSlider";
import Skeleton from "@/components/Skeleton";
import TrackInfo from "@/components/TrackInfo";
import VolumeControl from "@/components/VolumeControl";

/**
 * Desktop: full 96px player bar across the bottom of the app grid.
 * Mobile: compact 64px mini player floating above the bottom navigation.
 */
export default function PlayerBar() {
  const hydrated = useStoresHydrated();
  const progress = usePlayerStore((state) => state.progress);
  const duration = usePlayerStore((state) => state.duration);
  const currentTrackId = usePlayerStore((state) => state.currentTrackId);
  const isNowPlayingOpen = useUiStore((state) => state.isNowPlayingOpen);
  const openNowPlaying = useUiStore((state) => state.openNowPlaying);
  const toggleNowPlaying = () => useUiStore.getState().setNowPlayingOpen(!isNowPlayingOpen);

  const percent = currentTrackId && duration > 0 ? Math.min(100, Math.max(0, (progress / duration) * 100)) : 0;

  if (!hydrated) {
    return (
      <>
        <aside
          aria-label="Player loading"
          className="hidden h-24 items-center gap-4 border-t border-white/[0.08] bg-bg px-6 md:col-span-2 md:row-start-2 md:flex"
        >
          <Skeleton className="h-14 w-14 shrink-0" />
          <div className="space-y-2">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-3 w-24" />
          </div>
          <Skeleton className="mx-auto h-10 w-64 rounded-full" />
          <Skeleton className="h-4 w-28" />
        </aside>
        <div className="fixed inset-x-2 bottom-[calc(72px+env(safe-area-inset-bottom))] z-40 h-16 md:hidden">
          <Skeleton className="h-full w-full rounded-xl" />
        </div>
      </>
    );
  }

  return (
    <>
      <aside
        aria-label="Player"
        className="hidden h-24 items-center gap-4 border-t border-white/[0.08] bg-bg px-4 md:col-span-2 md:row-start-2 md:flex lg:gap-6 lg:px-6"
      >
        <div className="min-w-0 flex-1 basis-0 lg:basis-[27%]">
          <TrackInfo variant="bar" />
        </div>

        <div className="flex min-w-0 flex-[1.6] flex-col items-center justify-center gap-0.5">
          <PlaybackControls />
          <ProgressSlider className="w-full max-w-[680px]" inputClassName="md:h-7" />
        </div>

        <div className="flex min-w-0 flex-1 basis-0 items-center justify-end gap-1 lg:basis-[27%]">
          <VolumeControl className="hidden lg:flex" />
          <IconButton
            label={isNowPlayingOpen ? "Close Now Playing panel" : "Open Now Playing panel"}
            tone="white"
            active={isNowPlayingOpen}
            onClick={toggleNowPlaying}
          >
            <Maximize2 className="h-[18px] w-[18px]" aria-hidden="true" />
          </IconButton>
        </div>
      </aside>

      <div className="fixed inset-x-2 bottom-[calc(72px+env(safe-area-inset-bottom))] z-40 h-16 overflow-hidden rounded-xl border border-white/10 bg-elevated/95 shadow-2xl shadow-black/50 backdrop-blur-xl md:hidden">
        <div className="absolute inset-x-0 top-0 h-[3px] bg-white/10" aria-hidden="true">
          <div className="h-full bg-primary transition-[width] duration-150" style={{ width: `${percent}%` }} />
        </div>
        <div className="flex h-full items-center gap-1 px-2 pt-[3px]">
          <TrackInfo variant="mini" onOpen={openNowPlaying} />
          <PlaybackControls compact />
          <IconButton label="Open Now Playing" tone="white" onClick={openNowPlaying}>
            <Maximize2 className="h-5 w-5" aria-hidden="true" />
          </IconButton>
        </div>
      </div>
    </>
  );
}
