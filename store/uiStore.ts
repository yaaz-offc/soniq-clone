import { create } from "zustand";
import type { ActiveFilter, LibraryTab, ToastItem, ToastTone } from "@/lib/types";

export interface UiState {
  searchQuery: string;
  activeFilter: ActiveFilter;
  libraryTab: LibraryTab;
  toasts: ToastItem[];
  isBooting: boolean;
  isNowPlayingOpen: boolean;
  createPlaylistModalOpen: boolean;
  pendingTrackId: string | null;
  setSearchQuery: (query: string) => void;
  setActiveFilter: (filter: ActiveFilter) => void;
  setLibraryTab: (tab: LibraryTab) => void;
  addToast: (message: string, tone?: ToastTone) => void;
  dismissToast: (id: string) => void;
  finishBoot: () => void;
  setNowPlayingOpen: (open: boolean) => void;
  openNowPlaying: () => void;
  closeNowPlaying: () => void;
  openCreatePlaylist: (trackId?: string) => void;
  closeCreatePlaylist: () => void;
}

let toastCounter = 0;

export const useUiStore = create<UiState>()((set, get) => ({
  searchQuery: "",
  activeFilter: "all",
  libraryTab: "playlists",
  toasts: [],
  isBooting: true,
  isNowPlayingOpen: false,
  createPlaylistModalOpen: false,
  pendingTrackId: null,

  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setActiveFilter: (activeFilter) => set({ activeFilter }),
  setLibraryTab: (libraryTab) => set({ libraryTab }),

  addToast: (message, tone = "info") => {
    toastCounter += 1;
    const id = `toast-${Date.now().toString(36)}-${toastCounter}`;
    set((state) => ({ toasts: [...state.toasts.slice(-2), { id, message, tone }] }));
    if (typeof window !== "undefined") {
      window.setTimeout(() => {
        get().dismissToast(id);
      }, 4500);
    }
  },

  dismissToast: (id) => set((state) => ({ toasts: state.toasts.filter((toast) => toast.id !== id) })),

  finishBoot: () => {
    if (get().isBooting) set({ isBooting: false });
  },

  setNowPlayingOpen: (isNowPlayingOpen) => set({ isNowPlayingOpen }),
  openNowPlaying: () => set({ isNowPlayingOpen: true }),
  closeNowPlaying: () => set({ isNowPlayingOpen: false }),

  openCreatePlaylist: (trackId) =>
    set({ createPlaylistModalOpen: true, pendingTrackId: trackId ?? null }),
  closeCreatePlaylist: () => set({ createPlaylistModalOpen: false, pendingTrackId: null }),
}));
