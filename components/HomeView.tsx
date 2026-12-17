"use client";

import { useEffect, useState } from "react";
import { Pause, Play } from "lucide-react";
import { useStoresHydrated } from "@/hooks/useStoresHydrated";
import { cn } from "@/lib/cn";
import {
  albums,
  artists,
  getAlbum,
  getArtist,
  getTrack,
  getTracksForAlbum,
  getTracksForPlaylist,
  playlists,
} from "@/lib/catalog";
import { formatTotalDuration, trackCount } from "@/lib/format";
import type { Track } from "@/lib/types";
import { usePlayerStore } from "@/store/playerStore";
import { useUiStore } from "@/store/uiStore";
import Card from "@/components/Card";
import CoverArt from "@/components/CoverArt";
import EmptyState from "@/components/EmptyState";
import Equalizer from "@/components/Equalizer";
import PageSkeleton from "@/components/PageSkeleton";
import SectionHeader from "@/components/SectionHeader";

function greetingForHour(hour: number): string {
  if (hour >= 5 && hour < 12) return "Good morning";
  if (hour >= 12 && hour < 18) return "Good afternoon";
  return "Good evening";
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

/** Home: time-of-day greeting, recently played rail, playlist grid, and album grid. */
export default function HomeView() {
  const hydrated = useStoresHydrated();
  const booting = useUiStore((state) => state.isBooting);
  const [greeting, setGreeting] = useState("Good evening");

  const recentTrackIds = usePlayerStore((state) => state.recentTrackIds);
  const currentTrackId = usePlayerStore((state) => state.currentTrackId);
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const playerQueue = usePlayerStore((state) => state.queue);
  const playFromQueue = usePlayerStore((state) => state.playFromQueue);
  const togglePlay = usePlayerStore((state) => state.togglePlay);

  useEffect(() => {
    setGreeting(greetingForHour(new Date().getHours()));
  }, []);

  if (!hydrated || booting) {
    return <PageSkeleton variant="home" />;
  }

  const recentTracks = recentTrackIds
    .map((id) => getTrack(id))
    .filter((track): track is Track => Boolean(track));
  const recentQueue = recentTracks.map((track) => track.id);

  const handleRecentClick = (track: Track, index: number) => {
    const activeHere = currentTrackId === track.id && arraysEqual(recentQueue, playerQueue);
    if (activeHere) togglePlay();
    else playFromQueue(recentQueue, index);
  };

  const playlistCards = playlists.map((playlist) => {
    const tracks = getTracksForPlaylist(playlist.id);
    return { playlist, tracks, queue: tracks.map((track) => track.id) };
  });

  const albumCards = albums.map((album) => {
    const tracks = getTracksForAlbum(album.id);
    return {
      album,
      tracks,
      queue: tracks.map((track) => track.id),
      artist: getArtist(album.artistId),
      total: formatTotalDuration(tracks.reduce((sum, track) => sum + track.duration, 0)),
    };
  });

  return (
    <div className="space-y-10 md:space-y-12">
      <section className="relative overflow-hidden rounded-2xl border border-white/[0.06] bg-[linear-gradient(135deg,#242424_0%,#181818_58%,#181818_100%)] p-5 sm:p-7 md:p-9">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-16 -top-24 h-72 w-72 rounded-full bg-primary/20 blur-3xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-28 right-24 h-56 w-56 rounded-full bg-[#7C4DFF]/15 blur-3xl"
        />
        <div className="relative max-w-2xl">
          <p className="inline-flex items-center gap-2 rounded-full border border-primary/25 bg-primary/10 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.16em] text-primary">
            Soniq sessions
          </p>
          <h1 className="mt-4 text-3xl font-black leading-tight tracking-[-0.03em] text-white sm:text-4xl lg:text-[44px]">
            {greeting}.
          </h1>
          <p className="mt-3 max-w-xl text-sm leading-6 text-muted md:text-base">
            Original demo tracks, hand-picked playlists, and cover art made from scratch. Press play and stay a
            while.
          </p>
        </div>
      </section>

      <section aria-labelledby="recently-played-heading">
        <SectionHeader
          id="recently-played-heading"
          title="Recently played"
          subtitle="Pick up where you left off."
        />
        {recentTracks.length === 0 ? (
          <EmptyState
            icon={Play}
            title="Nothing played yet"
            description="Start a track from a playlist or album and it will appear here."
          />
        ) : (
          <div className="-mx-4 flex snap-x gap-3 overflow-x-auto px-4 pb-3 md:mx-0 md:px-0">
            {recentTracks.map((track, index) => {
              const album = getAlbum(track.albumId);
              const artist = getArtist(track.artistId);
              const activeHere = currentTrackId === track.id && arraysEqual(recentQueue, playerQueue);
              const showPause = activeHere && isPlaying;
              return (
                <button
                  key={track.id}
                  type="button"
                  onClick={() => handleRecentClick(track, index)}
                  aria-label={
                    showPause
                      ? `Pause ${track.title} by ${artist?.name ?? "Unknown artist"}`
                      : `Play ${track.title} by ${artist?.name ?? "Unknown artist"}`
                  }
                  aria-current={currentTrackId === track.id ? "true" : undefined}
                  className={cn(
                    "group flex w-[252px] shrink-0 snap-start items-center gap-3 rounded-lg p-2.5 pr-3 text-left transition-colors sm:w-[276px]",
                    currentTrackId === track.id ? "bg-elevated" : "bg-surface hover:bg-elevated",
                  )}
                >
                  <div className="relative shrink-0">
                    {album ? (
                      <CoverArt cover={album.cover} className="h-14 w-14 rounded-md" />
                    ) : (
                      <span className="block h-14 w-14 rounded-md bg-white/10" aria-hidden="true" />
                    )}
                    {currentTrackId === track.id ? (
                      <span className="absolute bottom-1 right-1 flex h-5 w-6 items-end justify-center rounded bg-black/70 px-1 pb-1">
                        <Equalizer playing={isPlaying} />
                      </span>
                    ) : null}
                  </div>
                  <span className="min-w-0 flex-1">
                    <span
                      className={cn(
                        "block truncate text-sm font-semibold",
                        currentTrackId === track.id ? "text-primary" : "text-white",
                      )}
                      title={track.title}
                    >
                      {track.title}
                    </span>
                    <span className="mt-0.5 block truncate text-xs text-muted" title={artist?.name}>
                      {artist?.name ?? "Unknown artist"}
                    </span>
                  </span>
                  <span
                    aria-hidden="true"
                    className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-primary text-black opacity-100 shadow-lg shadow-black/30 transition md:opacity-0 md:group-hover:opacity-100 md:group-focus-visible:opacity-100"
                  >
                    {showPause ? (
                      <Pause className="h-4 w-4 fill-current" />
                    ) : (
                      <Play className="ml-0.5 h-4 w-4 fill-current" />
                    )}
                  </span>
                </button>
              );
            })}
          </div>
        )}
      </section>

      <section aria-labelledby="made-for-you-heading">
        <SectionHeader
          id="made-for-you-heading"
          title="Made for you"
          subtitle="Editorial playlists from the Soniq studio."
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {playlistCards.map(({ playlist, tracks, queue }) => (
            <Card
              key={playlist.id}
              href={`/playlist/${playlist.id}`}
              title={playlist.title}
              subtitle={playlist.description}
              meta={`${playlist.owner} · ${trackCount(tracks.length)}`}
              cover={playlist.cover}
              onPlay={queue.length > 0 ? () => playFromQueue(queue, 0) : undefined}
              playLabel={`Play ${playlist.title}`}
            />
          ))}
        </div>
      </section>

      <section aria-labelledby="albums-heading">
        <SectionHeader
          id="albums-heading"
          title="Albums for the long way home"
          subtitle="Four records, sixteen original tracks, zero filler."
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {albumCards.map(({ album, tracks, queue, artist, total }) => (
            <Card
              key={album.id}
              href={`/album/${album.id}`}
              title={album.title}
              subtitle={`${artist?.name ?? "Unknown artist"} · ${album.year}`}
              meta={`${trackCount(tracks.length)} · ${total}`}
              cover={album.cover}
              onPlay={queue.length > 0 ? () => playFromQueue(queue, 0) : undefined}
              playLabel={`Play ${album.title} by ${artist?.name ?? "Unknown artist"}`}
            />
          ))}
        </div>
      </section>

      <p className="sr-only">
        Catalog includes {playlists.length + albums.length} collections across {artists.length} artists.
      </p>
    </div>
  );
}
