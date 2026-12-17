"use client";

import { useEffect, useMemo, useState } from "react";
import { Search } from "lucide-react";
import { useStoresHydrated } from "@/hooks/useStoresHydrated";
import {
  BROWSE_CATEGORIES,
  countResults,
  getAlbumsForArtist,
  getArtist,
  getTracksForAlbum,
  getTracksForArtist,
  resolveTracks,
  searchCatalog,
} from "@/lib/catalog";
import { trackCount } from "@/lib/format";
import type { ActiveFilter, PlaylistDisplay } from "@/lib/types";
import { useLibraryStore } from "@/store/libraryStore";
import { usePlayerStore } from "@/store/playerStore";
import { useUiStore } from "@/store/uiStore";
import Card from "@/components/Card";
import Chip from "@/components/Chip";
import CoverArt from "@/components/CoverArt";
import EmptyState from "@/components/EmptyState";
import SectionHeader from "@/components/SectionHeader";
import SearchBar from "@/components/SearchBar";
import PageSkeleton from "@/components/PageSkeleton";
import TrackList from "@/components/TrackList";

const FILTERS: Array<{ value: ActiveFilter; label: string }> = [
  { value: "all", label: "All" },
  { value: "playlists", label: "Playlists" },
  { value: "artists", label: "Artists" },
  { value: "albums", label: "Albums" },
];

const TRACK_PREVIEW_LIMIT = 6;

function playlistQueue(playlist: PlaylistDisplay): string[] {
  return resolveTracks(playlist.trackIds).map((track) => track.id);
}

/** Live catalog search with filter chips and browse categories for an empty query. */
export default function SearchView() {
  const hydrated = useStoresHydrated();
  const booting = useUiStore((state) => state.isBooting);
  const query = useUiStore((state) => state.searchQuery);
  const activeFilter = useUiStore((state) => state.activeFilter);
  const setSearchQuery = useUiStore((state) => state.setSearchQuery);
  const setActiveFilter = useUiStore((state) => state.setActiveFilter);

  const userPlaylists = useLibraryStore((state) => state.userPlaylists);
  const playFromQueue = usePlayerStore((state) => state.playFromQueue);

  const [showAllTracks, setShowAllTracks] = useState(false);

  const results = useMemo(
    () => searchCatalog(query, activeFilter, userPlaylists),
    [query, activeFilter, userPlaylists],
  );

  useEffect(() => {
    setShowAllTracks(false);
  }, [query, activeFilter]);

  if (!hydrated || booting) {
    return <PageSkeleton variant="search" />;
  }

  const trimmed = query.trim();
  const hasQuery = trimmed.length > 0;
  const total = countResults(results);
  const visibleTracks = showAllTracks ? results.tracks : results.tracks.slice(0, TRACK_PREVIEW_LIMIT);
  const trackQueue = results.tracks.map((track) => track.id);
  const filterLabel = activeFilter === "all" ? "" : ` in ${activeFilter}`;

  return (
    <div className="space-y-6 md:space-y-8">
      <div>
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Search</p>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-white md:text-4xl">Find your next favorite</h1>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
          Search original tracks, artists, albums, playlists, and the playlists you make yourself.
        </p>
      </div>

      <SearchBar value={query} onChange={setSearchQuery} />

      <div role="group" aria-label="Filter search results" className="-mx-4 flex gap-2 overflow-x-auto px-4 pb-1 md:mx-0 md:px-0">
        {FILTERS.map((filter) => (
          <Chip
            key={filter.value}
            active={activeFilter === filter.value}
            onClick={() => setActiveFilter(filter.value)}
          >
            {filter.label}
          </Chip>
        ))}
      </div>

      {!hasQuery ? (
        <section aria-labelledby="browse-heading" className="space-y-4">
          <SectionHeader
            id="browse-heading"
            title="Browse all"
            subtitle="Pick a mood, a genre, or an hour of the day."
            className="mb-0"
          />
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
            {BROWSE_CATEGORIES.map((category) => (
              <button
                key={category.id}
                type="button"
                onClick={() => setSearchQuery(category.query)}
                aria-label={`Browse ${category.label}`}
                className="group relative aspect-[16/10] overflow-hidden rounded-xl text-left shadow-lg shadow-black/20 ring-1 ring-white/10 transition duration-200 hover:ring-white/30"
              >
                <CoverArt
                  cover={category.cover}
                  className="absolute inset-0 h-full w-full transition-transform duration-300 group-hover:scale-105"
                />
                <span
                  aria-hidden="true"
                  className="absolute inset-0 bg-[linear-gradient(to_top,rgba(0,0,0,0.8)_0%,rgba(0,0,0,0.12)_58%,rgba(0,0,0,0)_100%)]"
                />
                <span className="absolute inset-x-4 bottom-3.5 text-lg font-extrabold leading-tight tracking-tight text-white drop-shadow-md sm:text-xl">
                  {category.label}
                </span>
              </button>
            ))}
          </div>
        </section>
      ) : (
        <div className="space-y-8 md:space-y-10">
          <p role="status" aria-live="polite" className="text-sm text-muted">
            {total === 0
              ? `No results for "${trimmed}"${filterLabel}`
              : `${total} ${total === 1 ? "result" : "results"} for "${trimmed}"${filterLabel}`}
          </p>

          {total === 0 ? (
            <EmptyState
              icon={Search}
              title="No matches found"
              description={`We couldn't find anything for "${trimmed}"${filterLabel}. Try an artist, a genre like "dream pop", or a playlist mood like "late night".`}
              action={{ label: "Clear search", onClick: () => setSearchQuery("") }}
            />
          ) : (
            <>
              {results.tracks.length > 0 ? (
                <section aria-labelledby="search-tracks-heading">
                  <SectionHeader
                    id="search-tracks-heading"
                    title="Tracks"
                    subtitle={`${trackCount(results.tracks.length)} matching your search.`}
                  />
                  <TrackList
                    tracks={visibleTracks}
                    queue={trackQueue}
                    label="Search result tracks"
                  />
                  {results.tracks.length > TRACK_PREVIEW_LIMIT ? (
                    <div className="mt-4 flex justify-center">
                      <button
                        type="button"
                        onClick={() => setShowAllTracks((value) => !value)}
                        className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 px-5 text-sm font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/[0.06]"
                      >
                        {showAllTracks
                          ? "Show fewer tracks"
                          : `Show all ${results.tracks.length} tracks`}
                      </button>
                    </div>
                  ) : null}
                </section>
              ) : null}

              {results.playlists.length > 0 ? (
                <section aria-labelledby="search-playlists-heading">
                  <SectionHeader id="search-playlists-heading" title="Playlists" />
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
                    {results.playlists.map((playlist) => {
                      const queue = playlistQueue(playlist);
                      return (
                        <Card
                          key={playlist.id}
                          href={`/playlist/${playlist.id}`}
                          title={playlist.title}
                          subtitle={playlist.description}
                          meta={`${playlist.owner} · ${trackCount(playlist.trackIds.length)}`}
                          cover={playlist.cover}
                          onPlay={queue.length > 0 ? () => playFromQueue(queue, 0) : undefined}
                          playLabel={`Play ${playlist.title}`}
                        />
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {results.artists.length > 0 ? (
                <section aria-labelledby="search-artists-heading">
                  <SectionHeader id="search-artists-heading" title="Artists" />
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
                    {results.artists.map((artist) => {
                      const firstAlbum = getAlbumsForArtist(artist.id)[0];
                      const artistQueue = getTracksForArtist(artist.id).map((track) => track.id);
                      return (
                        <Card
                          key={artist.id}
                          href={firstAlbum ? `/album/${firstAlbum.id}` : "/search"}
                          title={artist.name}
                          subtitle={artist.genres.join(" · ")}
                          cover={artist.cover}
                          round
                          onPlay={artistQueue.length > 0 ? () => playFromQueue(artistQueue, 0) : undefined}
                          playLabel={`Play ${artist.name}`}
                        />
                      );
                    })}
                  </div>
                </section>
              ) : null}

              {results.albums.length > 0 ? (
                <section aria-labelledby="search-albums-heading">
                  <SectionHeader id="search-albums-heading" title="Albums" />
                  <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
                    {results.albums.map((album) => {
                      const artist = getArtist(album.artistId);
                      const albumTracks = getTracksForAlbum(album.id);
                      const queue = albumTracks.map((track) => track.id);
                      return (
                        <Card
                          key={album.id}
                          href={`/album/${album.id}`}
                          title={album.title}
                          subtitle={`${artist?.name ?? "Unknown artist"} · ${album.year}`}
                          meta={`${album.genres[0] ?? "Album"} · ${trackCount(albumTracks.length)}`}
                          cover={album.cover}
                          onPlay={queue.length > 0 ? () => playFromQueue(queue, 0) : undefined}
                          playLabel={`Play ${album.title} by ${artist?.name ?? "Unknown artist"}`}
                        />
                      );
                    })}
                  </div>
                </section>
              ) : null}
            </>
          )}
        </div>
      )}
    </div>
  );
}
