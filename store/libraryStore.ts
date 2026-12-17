import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { getPlaylist, getTrack, playlists, tracks } from "@/lib/catalog";
import { isCoverTheme, isCoverVariant, pickUserCover, USER_PLAYLIST_COVERS } from "@/lib/covers";
import { safeLocalStorage } from "@/lib/storage";
import type { UserPlaylist } from "@/lib/types";

export type AddTrackResult = "added" | "exists" | "missing";

export interface LibraryState {
  savedPlaylistIds: string[];
  savedAlbumIds: string[];
  likedTrackIds: string[];
  userPlaylists: UserPlaylist[];
  toggleSavedPlaylist: (playlistId: string) => boolean;
  toggleSavedAlbum: (albumId: string) => boolean;
  toggleLikedTrack: (trackId: string) => boolean;
  createPlaylist: (name: string, initialTrackId?: string) => string | null;
  deletePlaylist: (playlistId: string) => void;
  addTrackToPlaylist: (playlistId: string, trackId: string) => AddTrackResult;
  removeTrackFromPlaylist: (playlistId: string, trackId: string) => void;
}

type LibraryPersisted = Pick<
  LibraryState,
  "savedPlaylistIds" | "savedAlbumIds" | "likedTrackIds" | "userPlaylists"
>;

const validPlaylistIds = new Set(playlists.map((playlist) => playlist.id));
const validAlbumIds = new Set<string>(
  // Albums are the set of album ids referenced by local tracks; imported here to avoid a second source of truth.
  [...new Set(tracks.map((track) => track.albumId))],
);
const validTrackIds = new Set(tracks.map((track) => track.id));

const persistedDefaults: LibraryPersisted = {
  savedPlaylistIds: ["signal-sessions", "slow-sunday"],
  savedAlbumIds: ["afterglow-arcade"],
  likedTrackIds: [],
  userPlaylists: [],
};

function uniqueValid(value: unknown, valid: Set<string>): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const id of value) {
    if (typeof id === "string" && valid.has(id) && !seen.has(id)) {
      seen.add(id);
      result.push(id);
    }
  }
  return result;
}

function makePlaylistId(): string {
  return `user-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 6)}`;
}

function sanitizeUserPlaylists(raw: unknown): UserPlaylist[] {
  if (!Array.isArray(raw)) return [];
  const result: UserPlaylist[] = [];
  const seenIds = new Set<string>();

  raw.forEach((item, index) => {
    if (!item || typeof item !== "object") return;
    const data = item as Record<string, unknown>;
    const rawName = typeof data.name === "string" ? data.name.trim() : "";
    if (!rawName) return;
    const name = rawName.slice(0, 60);

    let id = typeof data.id === "string" && data.id.startsWith("user-") ? data.id : makePlaylistId();
    while (seenIds.has(id)) id = makePlaylistId();
    seenIds.add(id);

    const rawTracks = Array.isArray(data.trackIds) ? data.trackIds : [];
    const trackIds = uniqueValid(rawTracks, validTrackIds).slice(0, 200);

    let cover = pickUserCover(index);
    if (isCoverTheme(data.cover)) {
      cover = { ...data.cover };
    } else if (isCoverVariant(data.variant)) {
      cover = { ...USER_PLAYLIST_COVERS[index % USER_PLAYLIST_COVERS.length], variant: data.variant };
    }

    const createdAt =
      typeof data.createdAt === "string" && !Number.isNaN(Date.parse(data.createdAt))
        ? data.createdAt
        : new Date(0).toISOString();

    result.push({ id, name, trackIds, createdAt, cover });
  });

  return result;
}

function arraysEqual(a: string[], b: string[]): boolean {
  return a.length === b.length && a.every((value, index) => value === b[index]);
}

/** Validate saved library data; bad shapes or bad ids fall back to safe values. */
function sanitizeLibrary(raw: unknown): LibraryPersisted {
  if (!raw || typeof raw !== "object") {
    return {
      savedPlaylistIds: [...persistedDefaults.savedPlaylistIds],
      savedAlbumIds: [...persistedDefaults.savedAlbumIds],
      likedTrackIds: [],
      userPlaylists: [],
    };
  }
  const data = raw as Record<string, unknown>;
  return {
    savedPlaylistIds: Array.isArray(data.savedPlaylistIds)
      ? uniqueValid(data.savedPlaylistIds, validPlaylistIds)
      : [...persistedDefaults.savedPlaylistIds],
    savedAlbumIds: Array.isArray(data.savedAlbumIds)
      ? uniqueValid(data.savedAlbumIds, validAlbumIds)
      : [...persistedDefaults.savedAlbumIds],
    likedTrackIds: Array.isArray(data.likedTrackIds) ? uniqueValid(data.likedTrackIds, validTrackIds) : [],
    userPlaylists: Array.isArray(data.userPlaylists) ? sanitizeUserPlaylists(data.userPlaylists) : [],
  };
}

export const useLibraryStore = create<LibraryState>()(
  persist<LibraryState, [], [], LibraryPersisted>(
    (set, get) => ({
      ...persistedDefaults,

      toggleSavedPlaylist: (playlistId) => {
        if (!getPlaylist(playlistId)) return false;
        const state = get();
        const isSaved = state.savedPlaylistIds.includes(playlistId);
        set({
          savedPlaylistIds: isSaved
            ? state.savedPlaylistIds.filter((id) => id !== playlistId)
            : [...state.savedPlaylistIds, playlistId],
        });
        return !isSaved;
      },

      toggleSavedAlbum: (albumId) => {
        if (!validAlbumIds.has(albumId)) return false;
        const state = get();
        const isSaved = state.savedAlbumIds.includes(albumId);
        set({
          savedAlbumIds: isSaved
            ? state.savedAlbumIds.filter((id) => id !== albumId)
            : [...state.savedAlbumIds, albumId],
        });
        return !isSaved;
      },

      toggleLikedTrack: (trackId) => {
        if (!getTrack(trackId)) return false;
        const state = get();
        const isLiked = state.likedTrackIds.includes(trackId);
        set({
          likedTrackIds: isLiked
            ? state.likedTrackIds.filter((id) => id !== trackId)
            : [...state.likedTrackIds, trackId],
        });
        return !isLiked;
      },

      createPlaylist: (name, initialTrackId) => {
        const cleanName = name.trim().slice(0, 60);
        if (!cleanName) return null;
        const state = get();
        let id = makePlaylistId();
        while (state.userPlaylists.some((playlist) => playlist.id === id) || validPlaylistIds.has(id)) {
          id = makePlaylistId();
        }
        const trackIds = initialTrackId && validTrackIds.has(initialTrackId) ? [initialTrackId] : [];
        const cover = pickUserCover(state.userPlaylists.length + cleanName.length + id.length);
        const newPlaylist: UserPlaylist = {
          id,
          name: cleanName,
          trackIds,
          createdAt: new Date().toISOString(),
          cover,
        };
        set({ userPlaylists: [...state.userPlaylists, newPlaylist] });
        return id;
      },

      deletePlaylist: (playlistId) => {
        set({ userPlaylists: get().userPlaylists.filter((playlist) => playlist.id !== playlistId) });
      },

      addTrackToPlaylist: (playlistId, trackId) => {
        const state = get();
        const playlist = state.userPlaylists.find((item) => item.id === playlistId);
        if (!playlist || !validTrackIds.has(trackId)) return "missing";
        if (playlist.trackIds.includes(trackId)) return "exists";
        set({
          userPlaylists: state.userPlaylists.map((item) =>
            item.id === playlistId ? { ...item, trackIds: [...item.trackIds, trackId] } : item,
          ),
        });
        return "added";
      },

      removeTrackFromPlaylist: (playlistId, trackId) => {
        const state = get();
        const current = state.userPlaylists.find((item) => item.id === playlistId);
        if (!current) return;
        const nextIds = current.trackIds.filter((id) => id !== trackId);
        if (arraysEqual(current.trackIds, nextIds)) return;
        set({
          userPlaylists: state.userPlaylists.map((item) =>
            item.id === playlistId ? { ...item, trackIds: nextIds } : item,
          ),
        });
      },
    }),
    {
      name: "soniq-library-v1",
      version: 1,
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state): LibraryPersisted => ({
        savedPlaylistIds: state.savedPlaylistIds,
        savedAlbumIds: state.savedAlbumIds,
        likedTrackIds: state.likedTrackIds,
        userPlaylists: state.userPlaylists,
      }),
      merge: (persisted, current) => ({
        ...current,
        ...sanitizeLibrary(persisted),
      }),
    },
  ),
);
