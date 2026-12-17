export type CoverVariant = "arcade" | "orbit" | "tide" | "bloom" | "prism" | "lantern" | "wave";

export interface CoverTheme {
  variant: CoverVariant;
  from: string;
  via: string;
  to: string;
}

export interface Artist {
  id: string;
  name: string;
  genres: string[];
  bio: string;
  cover: CoverTheme;
}

export interface Album {
  id: string;
  title: string;
  artistId: string;
  year: number;
  genres: string[];
  description: string;
  cover: CoverTheme;
}

export interface Track {
  id: string;
  title: string;
  albumId: string;
  artistId: string;
  trackNumber: number;
  duration: number;
  audioSrc: string;
}

export interface Playlist {
  id: string;
  title: string;
  description: string;
  owner: string;
  tags: string[];
  trackIds: string[];
  cover: CoverTheme;
}

export interface UserPlaylist {
  id: string;
  name: string;
  trackIds: string[];
  createdAt: string;
  cover: CoverTheme;
}

/** A catalog or user playlist normalized for cards and search. */
export interface PlaylistDisplay {
  id: string;
  title: string;
  description: string;
  owner: string;
  trackIds: string[];
  cover: CoverTheme;
  isUser: boolean;
}

export type RepeatMode = "off" | "all" | "one";
export type ActiveFilter = "all" | "playlists" | "artists" | "albums";
export type LibraryTab = "playlists" | "artists" | "albums";
export type ToastTone = "info" | "success" | "error";

export interface ToastItem {
  id: string;
  message: string;
  tone: ToastTone;
}

export interface SearchResults {
  tracks: Track[];
  artists: Artist[];
  albums: Album[];
  playlists: PlaylistDisplay[];
}
