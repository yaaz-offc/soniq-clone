"use client";

import { useState, type KeyboardEvent } from "react";
import { Disc, Library as LibraryIcon, ListMusic, Plus, User } from "lucide-react";
import { useStoresHydrated } from "@/hooks/useStoresHydrated";
import { cn } from "@/lib/cn";
import {
  getAlbum,
  getArtist,
  getPlaylist,
  getTracksForAlbum,
  getTracksForArtist,
  getTracksForPlaylist,
  resolveTracks,
} from "@/lib/catalog";
import { trackCount } from "@/lib/format";
import type { Album, Artist, CoverTheme, LibraryTab, Playlist, UserPlaylist } from "@/lib/types";
import { useLibraryStore } from "@/store/libraryStore";
import { usePlayerStore } from "@/store/playerStore";
import { useUiStore } from "@/store/uiStore";
import Card from "@/components/Card";
import ConfirmDialog from "@/components/ConfirmDialog";
import EmptyState from "@/components/EmptyState";
import PageSkeleton from "@/components/PageSkeleton";
import { getAlbumsForArtist } from "@/lib/catalog";

const TABS: Array<{ value: LibraryTab; label: string }> = [
  { value: "playlists", label: "Playlists" },
  { value: "artists", label: "Artists" },
  { value: "albums", label: "Albums" },
];

const GRID_CLASSES = "grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4";

/** Library tabs (Playlists, Artists, Albums), saved items, and the create-playlist flow. */
export default function LibraryView() {
  const hydrated = useStoresHydrated();
  const booting = useUiStore((state) => state.isBooting);
  const activeTab = useUiStore((state) => state.libraryTab);
  const setLibraryTab = useUiStore((state) => state.setLibraryTab);
  const openCreatePlaylist = useUiStore((state) => state.openCreatePlaylist);
  const addToast = useUiStore((state) => state.addToast);

  const savedPlaylistIds = useLibraryStore((state) => state.savedPlaylistIds);
  const savedAlbumIds = useLibraryStore((state) => state.savedAlbumIds);
  const likedTrackIds = useLibraryStore((state) => state.likedTrackIds);
  const userPlaylists = useLibraryStore((state) => state.userPlaylists);
  const toggleSavedPlaylist = useLibraryStore((state) => state.toggleSavedPlaylist);
  const toggleSavedAlbum = useLibraryStore((state) => state.toggleSavedAlbum);
  const deletePlaylist = useLibraryStore((state) => state.deletePlaylist);

  const playFromQueue = usePlayerStore((state) => state.playFromQueue);

  const [deleteTarget, setDeleteTarget] = useState<UserPlaylist | null>(null);

  if (!hydrated || booting) {
    return <PageSkeleton variant="library" />;
  }

  const savedPlaylists = savedPlaylistIds
    .map((id) => getPlaylist(id))
    .filter((playlist): playlist is Playlist => Boolean(playlist));
  const savedAlbums = savedAlbumIds
    .map((id) => getAlbum(id))
    .filter((album): album is Album => Boolean(album));

  const artistIds = new Set<string>();
  for (const album of savedAlbums) artistIds.add(album.artistId);
  for (const playlist of savedPlaylists) {
    for (const track of resolveTracks(playlist.trackIds)) artistIds.add(track.artistId);
  }
  for (const playlist of userPlaylists) {
    for (const track of resolveTracks(playlist.trackIds)) artistIds.add(track.artistId);
  }
  const libraryArtists = Array.from(artistIds)
    .map((id) => getArtist(id))
    .filter((artist): artist is Artist => Boolean(artist));

  const counts: Record<LibraryTab, number> = {
    playlists: userPlaylists.length + savedPlaylists.length,
    artists: libraryArtists.length,
    albums: savedAlbums.length,
  };
  const allEmpty = counts.playlists + counts.artists + counts.albums === 0;
  const statsLine = [
    `${counts.playlists} ${counts.playlists === 1 ? "playlist" : "playlists"}`,
    `${counts.albums} ${counts.albums === 1 ? "album" : "albums"}`,
    `${likedTrackIds.length} liked ${likedTrackIds.length === 1 ? "track" : "tracks"}`,
  ].join(" · ");

  const handleRemoveSavedPlaylist = (playlist: Playlist) => {
    const nowSaved = toggleSavedPlaylist(playlist.id);
    if (!nowSaved) addToast(`Removed "${playlist.title}" from Your Library`, "info");
  };

  const handleRemoveSavedAlbum = (album: Album, artistName: string) => {
    const nowSaved = toggleSavedAlbum(album.id);
    if (!nowSaved) addToast(`Removed "${album.title}" by ${artistName} from Your Library`, "info");
  };

  const handleDeletePlaylist = () => {
    if (!deleteTarget) return;
    deletePlaylist(deleteTarget.id);
    addToast(`Deleted playlist "${deleteTarget.name}"`, "info");
  };

  const onTabKeyDown = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
    let nextIndex: number | null = null;
    if (event.key === "ArrowRight") nextIndex = (index + 1) % TABS.length;
    else if (event.key === "ArrowLeft") nextIndex = (index - 1 + TABS.length) % TABS.length;
    else if (event.key === "Home") nextIndex = 0;
    else if (event.key === "End") nextIndex = TABS.length - 1;
    if (nextIndex === null) return;
    event.preventDefault();
    const nextTab = TABS[nextIndex];
    setLibraryTab(nextTab.value);
    window.setTimeout(() => document.getElementById(`library-tab-${nextTab.value}`)?.focus(), 0);
  };

  return (
    <div className="space-y-6 md:space-y-8">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div className="min-w-0">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Your collection</p>
          <h1 className="mt-1 text-3xl font-black tracking-tight text-white md:text-4xl">Your Library</h1>
          <p className="mt-2 text-sm text-muted">{statsLine}</p>
        </div>
        <button
          type="button"
          onClick={() => openCreatePlaylist()}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 self-start rounded-full bg-primary px-5 text-sm font-bold text-black transition-colors hover:bg-[#1ed760] sm:self-auto"
        >
          <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
          Create playlist
        </button>
      </div>

      <div>
        <div role="tablist" aria-label="Library views" className="flex flex-wrap gap-2">
          {TABS.map((tab, index) => {
            const active = activeTab === tab.value;
            return (
              <button
                key={tab.value}
                id={`library-tab-${tab.value}`}
                type="button"
                role="tab"
                aria-selected={active}
                aria-controls="library-panel"
                tabIndex={active ? 0 : -1}
                onClick={() => setLibraryTab(tab.value)}
                onKeyDown={(event) => onTabKeyDown(event, index)}
                className={cn(
                  "inline-flex h-11 items-center gap-2 rounded-full px-4 text-sm font-semibold transition-colors",
                  active ? "bg-white text-black" : "bg-elevated text-white hover:bg-white/15",
                )}
              >
                {tab.label}
                <span
                  className={cn(
                    "rounded-full px-1.5 py-0.5 text-[11px] font-bold tabular-nums",
                    active ? "bg-black/10 text-black/70" : "bg-white/10 text-muted",
                  )}
                >
                  {counts[tab.value]}
                </span>
              </button>
            );
          })}
        </div>

        <div
          id="library-panel"
          role="tabpanel"
          aria-labelledby={`library-tab-${activeTab}`}
          className="mt-5 md:mt-6"
        >
          {allEmpty ? (
            <EmptyState
              icon={LibraryIcon}
              title="Your library is empty"
              description="Save a playlist or album, or make one of your own. Anything you save or create will show up right here."
              action={{ label: "Browse music", href: "/search" }}
            />
          ) : null}

          {!allEmpty && activeTab === "playlists" ? (
            counts.playlists === 0 ? (
              <EmptyState
                icon={ListMusic}
                title="No playlists yet"
                description="Make a playlist of your own, or save an editorial playlist from Home and Search."
                action={{ label: "Create playlist", onClick: () => openCreatePlaylist() }}
              />
            ) : (
              <div className={GRID_CLASSES}>
                {userPlaylists.map((playlist) => {
                  const queue = resolveTracks(playlist.trackIds).map((track) => track.id);
                  return (
                    <Card
                      key={playlist.id}
                      href={`/playlist/${playlist.id}`}
                      title={playlist.name}
                      subtitle="A playlist made by you."
                      meta={`Made by you · ${trackCount(playlist.trackIds.length)}`}
                      cover={playlist.cover}
                      onPlay={queue.length > 0 ? () => playFromQueue(queue, 0) : undefined}
                      playLabel={`Play ${playlist.name}`}
                      onRemove={() => setDeleteTarget(playlist)}
                      removeLabel={`Delete playlist ${playlist.name}`}
                    />
                  );
                })}
                {savedPlaylists.map((playlist) => {
                  const tracks = getTracksForPlaylist(playlist.id);
                  const queue = tracks.map((track) => track.id);
                  return (
                    <Card
                      key={playlist.id}
                      href={`/playlist/${playlist.id}`}
                      title={playlist.title}
                      subtitle={playlist.description}
                      meta={`${playlist.owner} · ${trackCount(tracks.length)}`}
                      cover={playlist.cover}
                      onPlay={queue.length > 0 ? () => playFromQueue(queue, 0) : undefined}
                      playLabel={`Play ${playlist.title}`}
                      onRemove={() => handleRemoveSavedPlaylist(playlist)}
                      removeLabel={`Remove ${playlist.title} from library`}
                    />
                  );
                })}
              </div>
            )
          ) : null}

          {!allEmpty && activeTab === "artists" ? (
            libraryArtists.length === 0 ? (
              <EmptyState
                icon={User}
                title="No artists yet"
                description="Save an album or playlist and the artists behind it will appear here."
                action={{ label: "Browse music", href: "/search" }}
              />
            ) : (
              <div className={GRID_CLASSES}>
                {libraryArtists.map((artist) => {
                  const firstAlbum = getAlbumsForArtist(artist.id)[0];
                  const queue = getTracksForArtist(artist.id).map((track) => track.id);
                  return (
                    <Card
                      key={artist.id}
                      href={firstAlbum ? `/album/${firstAlbum.id}` : "/library"}
                      title={artist.name}
                      subtitle={artist.genres.join(" · ")}
                      meta={firstAlbum ? `Album: ${firstAlbum.title}` : "Artist"}
                      cover={artist.cover}
                      round
                      onPlay={queue.length > 0 ? () => playFromQueue(queue, 0) : undefined}
                      playLabel={`Play ${artist.name}`}
                    />
                  );
                })}
              </div>
            )
          ) : null}

          {!allEmpty && activeTab === "albums" ? (
            savedAlbums.length === 0 ? (
              <EmptyState
                icon={Disc}
                title="No albums saved"
                description="Save an album from Home, Search, or any album page to build your shelf."
                action={{ label: "Browse albums", href: "/search" }}
              />
            ) : (
              <div className={GRID_CLASSES}>
                {savedAlbums.map((album) => {
                  const artist = getArtist(album.artistId);
                  const artistName = artist?.name ?? "Unknown artist";
                  const tracks = getTracksForAlbum(album.id);
                  const queue = tracks.map((track) => track.id);
                  return (
                    <Card
                      key={album.id}
                      href={`/album/${album.id}`}
                      title={album.title}
                      subtitle={`${artistName} · ${album.year}`}
                      meta={`${album.genres.join(" · ")} · ${trackCount(tracks.length)}`}
                      cover={album.cover}
                      onPlay={queue.length > 0 ? () => playFromQueue(queue, 0) : undefined}
                      playLabel={`Play ${album.title} by ${artistName}`}
                      onRemove={() => handleRemoveSavedAlbum(album, artistName)}
                      removeLabel={`Remove ${album.title} from library`}
                    />
                  );
                })}
              </div>
            )
          ) : null}
        </div>
      </div>

      <ConfirmDialog
        open={Boolean(deleteTarget)}
        title="Delete playlist?"
        description={
          deleteTarget
            ? `"${deleteTarget.name}" will be removed from your library. The tracks in the catalog are not affected.`
            : ""
        }
        confirmLabel="Delete playlist"
        destructive
        onConfirm={handleDeletePlaylist}
        onClose={() => setDeleteTarget(null)}
      />
    </div>
  );
}
