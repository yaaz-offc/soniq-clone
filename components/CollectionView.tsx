"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Disc, ListMusic, Pause, Play, Trash2 } from "lucide-react";
import { useStoresHydrated } from "@/hooks/useStoresHydrated";
import {
  getAlbum,
  getArtist,
  getPlaylist,
  getTrack,
  getTracksForAlbum,
  getTracksForPlaylist,
  resolveTracks,
  totalDuration,
} from "@/lib/catalog";
import { formatTotalDuration, trackCount } from "@/lib/format";
import type { CoverTheme, Track } from "@/lib/types";
import { useLibraryStore } from "@/store/libraryStore";
import { usePlayerStore } from "@/store/playerStore";
import { useUiStore } from "@/store/uiStore";
import ConfirmDialog from "@/components/ConfirmDialog";
import CoverArt from "@/components/CoverArt";
import EmptyState from "@/components/EmptyState";
import LibrarySaveButton from "@/components/LibrarySaveButton";
import PageSkeleton from "@/components/PageSkeleton";
import TrackList from "@/components/TrackList";

interface CollectionViewProps {
  kind: "playlist" | "album";
  id: string;
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

/** Shared detail page for catalog playlists, user playlists, and albums. */
export default function CollectionView({ kind, id }: CollectionViewProps) {
  const router = useRouter();
  const hydrated = useStoresHydrated();
  const booting = useUiStore((state) => state.isBooting);
  const addToast = useUiStore((state) => state.addToast);

  const userPlaylists = useLibraryStore((state) => state.userPlaylists);
  const removeTrackFromPlaylist = useLibraryStore((state) => state.removeTrackFromPlaylist);
  const deletePlaylist = useLibraryStore((state) => state.deletePlaylist);

  const currentTrackId = usePlayerStore((state) => state.currentTrackId);
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const playerQueue = usePlayerStore((state) => state.queue);
  const playFromQueue = usePlayerStore((state) => state.playFromQueue);
  const togglePlay = usePlayerStore((state) => state.togglePlay);

  const [confirmDelete, setConfirmDelete] = useState(false);

  if (!hydrated || booting) {
    return <PageSkeleton variant="detail" />;
  }

  const isPlaylist = kind === "playlist";
  const catalogPlaylist = isPlaylist ? getPlaylist(id) : undefined;
  const userPlaylist = isPlaylist ? userPlaylists.find((playlist) => playlist.id === id) : undefined;
  const album = !isPlaylist ? getAlbum(id) : undefined;

  let title = "";
  let description = "";
  let ownerLine = "";
  let eyebrow = "Playlist";
  let cover: CoverTheme | undefined;
  let tracks: Track[] = [];
  let metaLine = "";

  if (userPlaylist) {
    title = userPlaylist.name;
    description = "Your own mix. Add more tracks with the three-dot menu on any track row.";
    ownerLine = "You";
    eyebrow = "Playlist";
    cover = userPlaylist.cover;
    tracks = resolveTracks(userPlaylist.trackIds);
    metaLine = `${trackCount(tracks.length)} · ${formatTotalDuration(totalDuration(tracks))}`;
  } else if (catalogPlaylist) {
    title = catalogPlaylist.title;
    description = catalogPlaylist.description;
    ownerLine = catalogPlaylist.owner;
    eyebrow = "Playlist";
    cover = catalogPlaylist.cover;
    tracks = getTracksForPlaylist(catalogPlaylist.id);
    metaLine = `${trackCount(tracks.length)} · ${formatTotalDuration(totalDuration(tracks))}`;
  } else if (album) {
    const artist = getArtist(album.artistId);
    title = album.title;
    description = album.description;
    ownerLine = artist?.name ?? "Unknown artist";
    eyebrow = "Album";
    cover = album.cover;
    tracks = getTracksForAlbum(album.id);
    metaLine = `${album.year} · ${trackCount(tracks.length)} · ${formatTotalDuration(totalDuration(tracks))}`;
  }

  if (!cover) {
    return (
      <EmptyState
        icon={isPlaylist ? ListMusic : Disc}
        title={isPlaylist ? "Playlist not found" : "Album not found"}
        description={
          isPlaylist
            ? "This playlist may have been deleted, or the link may be out of date. Your saved playlists are waiting in Your Library."
            : "This album is not in the local catalog. Head back to Your Library to keep listening."
        }
        action={{ label: "Back to Your Library", href: "/library" }}
      />
    );
  }

  const queueIds = tracks.map((track) => track.id);
  const sameQueue = arraysEqual(playerQueue, queueIds);
  const isContextPlaying = queueIds.length > 0 && currentTrackId !== null && sameQueue && isPlaying;

  const handlePlayCollection = () => {
    if (queueIds.length === 0) return;
    if (sameQueue) togglePlay();
    else playFromQueue(queueIds, 0);
  };

  const handleRemoveTrack = (trackId: string) => {
    if (!userPlaylist) return;
    const target = getTrack(trackId);
    removeTrackFromPlaylist(userPlaylist.id, trackId);
    if (target) addToast(`Removed "${target.title}" from "${userPlaylist.name}"`, "info");
  };

  const handleConfirmDelete = () => {
    if (!userPlaylist) return;
    deletePlaylist(userPlaylist.id);
    addToast(`Deleted playlist "${userPlaylist.name}"`, "info");
    router.push("/library");
  };

  const playButtonLabel = isContextPlaying ? `Pause ${title}` : `Play ${title}`;

  return (
    <div className="mx-auto w-full max-w-6xl">
      <header className="relative overflow-hidden rounded-xl border border-white/[0.06] bg-surface p-4 md:p-6">
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: `linear-gradient(180deg, ${cover.from}99 0%, ${cover.via}3d 44%, rgba(24,24,24,0.96) 100%)`,
          }}
        />
        <div
          aria-hidden="true"
          className="absolute -right-20 -top-28 h-72 w-72 rounded-full opacity-30 blur-3xl"
          style={{ backgroundColor: cover.via }}
        />
        <div className="relative flex flex-col gap-5 sm:flex-row sm:items-end sm:gap-6">
          <CoverArt
            cover={cover}
            alt={`Cover art for ${title}`}
            className="aspect-square w-40 shrink-0 rounded-lg shadow-2xl shadow-black/50 ring-1 ring-white/10 sm:w-48 md:w-56 lg:w-60"
          />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-bold uppercase tracking-[0.2em] text-white/85">{eyebrow}</p>
            <h1
              className="mt-2 line-clamp-2 break-words text-3xl font-black leading-[1.05] tracking-[-0.03em] text-white sm:text-4xl lg:text-6xl"
              title={title}
            >
              {title}
            </h1>
            {description ? (
              <p className="mt-3 line-clamp-2 max-w-2xl text-sm leading-6 text-white/80" title={description}>
                {description}
              </p>
            ) : null}
            <p className="mt-3 text-sm text-white/90">
              By <span className="font-semibold text-white">{ownerLine}</span>
            </p>
            <p className="mt-1 text-sm text-white/75">{metaLine}</p>
          </div>
        </div>
      </header>

      <div className="mt-5 flex flex-wrap items-center gap-3 md:mt-6 md:gap-4">
        <button
          type="button"
          onClick={handlePlayCollection}
          disabled={queueIds.length === 0}
          aria-label={playButtonLabel}
          className="flex h-14 w-14 items-center justify-center rounded-full bg-primary text-black shadow-xl shadow-primary/20 transition duration-150 hover:scale-105 hover:bg-[#1ed760] disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:scale-100 md:h-16 md:w-16"
        >
          {isContextPlaying ? (
            <Pause className="h-6 w-6 fill-current md:h-7 md:w-7" aria-hidden="true" />
          ) : (
            <Play className="ml-1 h-6 w-6 fill-current md:h-7 md:w-7" aria-hidden="true" />
          )}
        </button>

        {catalogPlaylist ? <LibrarySaveButton kind="playlist" id={catalogPlaylist.id} /> : null}
        {album ? <LibrarySaveButton kind="album" id={album.id} /> : null}
        {userPlaylist ? (
          <button
            type="button"
            onClick={() => setConfirmDelete(true)}
            className="inline-flex h-11 items-center gap-2 rounded-full border border-white/15 px-4 text-sm font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/[0.06]"
          >
            <Trash2 className="h-[18px] w-[18px]" aria-hidden="true" />
            Delete playlist
          </button>
        ) : null}

        <span className="ml-auto hidden text-xs text-muted sm:block">Click any row to play it</span>
      </div>

      {tracks.length > 0 ? (
        <TrackList
          className="mt-5 md:mt-6"
          tracks={tracks}
          queue={queueIds}
          label={`Tracks in ${title}`}
          onRemoveTrack={userPlaylist ? handleRemoveTrack : undefined}
          removeLabel={userPlaylist ? `Remove from ${userPlaylist.name}` : undefined}
        />
      ) : (
        <div className="mt-5 md:mt-6">
          <EmptyState
            icon={ListMusic}
            title="This playlist is empty"
            description="Add tracks with the three-dot menu on any track row, or find something new in Search."
            action={{ label: "Find tracks", href: "/search" }}
          />
        </div>
      )}

      {userPlaylist ? (
        <ConfirmDialog
          open={confirmDelete}
          title="Delete playlist?"
          description={`"${userPlaylist.name}" will be removed from your library. The tracks in the catalog are not affected.`}
          confirmLabel="Delete playlist"
          destructive
          onConfirm={handleConfirmDelete}
          onClose={() => setConfirmDelete(false)}
        />
      ) : null}
    </div>
  );
}
