import albumsJson from "@/data/albums.json";
import artistsJson from "@/data/artists.json";
import playlistsJson from "@/data/playlists.json";
import tracksJson from "@/data/tracks.json";
import type {
  ActiveFilter,
  Album,
  Artist,
  CoverTheme,
  Playlist,
  PlaylistDisplay,
  SearchResults,
  Track,
  UserPlaylist,
} from "@/lib/types";

export const albums = albumsJson as Album[];
export const artists = artistsJson as Artist[];
export const playlists = playlistsJson as Playlist[];
export const tracks = tracksJson as Track[];

const albumMap = new Map(albums.map((album) => [album.id, album]));
const artistMap = new Map(artists.map((artist) => [artist.id, artist]));
const playlistMap = new Map(playlists.map((playlist) => [playlist.id, playlist]));
const trackMap = new Map(tracks.map((track) => [track.id, track]));

export const DEFAULT_QUEUE: string[] = tracks.map((track) => track.id);
export const DEFAULT_TRACK_ID = DEFAULT_QUEUE[0];
export const DEFAULT_RECENT_TRACK_IDS = [
  "pixel-sunrise",
  "paper-lanterns",
  "velvet-static",
  "glasshouse-morning",
  "neon-carousel",
];

export function getAlbum(id: string): Album | undefined {
  return albumMap.get(id);
}

export function getArtist(id: string): Artist | undefined {
  return artistMap.get(id);
}

export function getPlaylist(id: string): Playlist | undefined {
  return playlistMap.get(id);
}

export function getTrack(id: string): Track | undefined {
  return trackMap.get(id);
}

export function getTracksForAlbum(albumId: string): Track[] {
  return tracks.filter((track) => track.albumId === albumId).sort((a, b) => a.trackNumber - b.trackNumber);
}

export function getTracksForArtist(artistId: string): Track[] {
  return tracks.filter((track) => track.artistId === artistId);
}

export function getTracksForPlaylist(playlistId: string): Track[] {
  const playlist = getPlaylist(playlistId);
  if (!playlist) return [];
  return resolveTracks(playlist.trackIds);
}

export function getAlbumsForArtist(artistId: string): Album[] {
  return albums.filter((album) => album.artistId === artistId);
}

export function resolveTracks(trackIds: string[]): Track[] {
  return trackIds.map((id) => trackMap.get(id)).filter((track): track is Track => Boolean(track));
}

export function totalDuration(tracksOrIds: Array<Track | string>): number {
  return tracksOrIds.reduce((sum, item) => sum + (typeof item === "string" ? trackMap.get(item)?.duration ?? 0 : item.duration), 0);
}

export function catalogPlaylistToDisplay(playlist: Playlist): PlaylistDisplay {
  return {
    id: playlist.id,
    title: playlist.title,
    description: playlist.description,
    owner: playlist.owner,
    trackIds: playlist.trackIds,
    cover: playlist.cover,
    isUser: false,
  };
}

export function userPlaylistToDisplay(playlist: UserPlaylist): PlaylistDisplay {
  return {
    id: playlist.id,
    title: playlist.name,
    description: "A playlist made by you.",
    owner: "You",
    trackIds: playlist.trackIds,
    cover: playlist.cover,
    isUser: true,
  };
}

/* ------------------------------- search ------------------------------- */

export function normalizeText(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
}

function matchesAll(haystack: Array<string | number | string[] | undefined>, terms: string[]): boolean {
  const text = normalizeText(
    haystack
      .filter((part): part is string | number | string[] => part !== undefined)
      .flat()
      .join(" "),
  );
  return terms.every((term) => text.includes(term));
}

export function searchCatalog(query: string, filter: ActiveFilter, userPlaylists: UserPlaylist[] = []): SearchResults {
  const terms = normalizeText(query).split(/\s+/).filter(Boolean);
  if (terms.length === 0) {
    return { tracks: [], artists: [], albums: [], playlists: [] };
  }

  const includeTracks = filter === "all";
  const includeArtists = filter === "all" || filter === "artists";
  const includeAlbums = filter === "all" || filter === "albums";
  const includePlaylists = filter === "all" || filter === "playlists";

  const matchedTracks = includeTracks
    ? tracks.filter((track) => {
        const artist = getArtist(track.artistId);
        const album = getAlbum(track.albumId);
        return matchesAll([track.title, artist?.name, album?.title, artist?.genres, album?.genres], terms);
      })
    : [];

  const matchedArtists = includeArtists
    ? artists.filter((artist) => matchesAll([artist.name, artist.genres, artist.bio], terms))
    : [];

  const matchedAlbums = includeAlbums
    ? albums.filter((album) => {
        const artist = getArtist(album.artistId);
        return matchesAll([album.title, artist?.name, album.genres, album.description], terms);
      })
    : [];

  const matchedPlaylists: PlaylistDisplay[] = [];
  if (includePlaylists) {
    for (const playlist of playlists) {
      if (matchesAll([playlist.title, playlist.description, playlist.owner, playlist.tags], terms)) {
        matchedPlaylists.push(catalogPlaylistToDisplay(playlist));
      }
    }
    for (const playlist of userPlaylists) {
      const playlistTracks = resolveTracks(playlist.trackIds);
      const haystack = [
        playlist.name,
        ...playlistTracks.flatMap((track) => [track.title, getArtist(track.artistId)?.name]),
      ];
      if (matchesAll(haystack, terms)) {
        matchedPlaylists.push(userPlaylistToDisplay(playlist));
      }
    }
  }

  return { tracks: matchedTracks, artists: matchedArtists, albums: matchedAlbums, playlists: matchedPlaylists };
}

export function countResults(results: SearchResults): number {
  return results.tracks.length + results.artists.length + results.albums.length + results.playlists.length;
}

/* --------------------------- browse categories --------------------------- */

export interface BrowseCategory {
  id: string;
  label: string;
  query: string;
  cover: CoverTheme;
}

export const BROWSE_CATEGORIES: BrowseCategory[] = [
  { id: "dream-pop", label: "Dream Pop", query: "dream pop", cover: { variant: "prism", from: "#5B7CFA", via: "#A557F5", to: "#241255" } },
  { id: "electronic", label: "Electronic", query: "electronic", cover: { variant: "orbit", from: "#45E0D0", via: "#2E8BE6", to: "#0E2148" } },
  { id: "neo-soul", label: "Neo-Soul", query: "neo soul", cover: { variant: "tide", from: "#FFD166", via: "#E8784A", to: "#4A1F32" } },
  { id: "indie-folk", label: "Indie Folk", query: "indie folk", cover: { variant: "bloom", from: "#C6E07A", via: "#3E9B6C", to: "#143A3A" } },
  { id: "late-night", label: "Late Night", query: "late night", cover: { variant: "lantern", from: "#FF7DB6", via: "#7757FF", to: "#141849" } },
  { id: "morning", label: "Morning", query: "morning", cover: { variant: "arcade", from: "#FFB36B", via: "#E96A8B", to: "#4B236A" } },
  { id: "road-trip", label: "Road Trip", query: "road trip", cover: { variant: "wave", from: "#52D3C2", via: "#F4AD62", to: "#1C3D58" } },
  { id: "soul", label: "Soul & Slow", query: "soul", cover: { variant: "bloom", from: "#F8CF7A", via: "#D95D7A", to: "#3D1F45" } },
];
