import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";
import { seekAudioElement } from "@/lib/audioEngine";
import {
  DEFAULT_QUEUE,
  DEFAULT_RECENT_TRACK_IDS,
  DEFAULT_TRACK_ID,
  getTrack,
} from "@/lib/catalog";
import { clamp } from "@/lib/format";
import { safeLocalStorage } from "@/lib/storage";
import type { RepeatMode } from "@/lib/types";

export interface PlayerState {
  currentTrackId: string | null;
  isPlaying: boolean;
  progress: number;
  duration: number;
  volume: number;
  muted: boolean;
  queue: string[];
  queueIndex: number;
  shuffle: boolean;
  repeatMode: RepeatMode;
  recentTrackIds: string[];
  /** Shuffle order is an index permutation of queue and is not persisted. */
  shuffleOrder: number[];
  shufflePosition: number;
  /** Incremented to restart the same track without changing isPlaying. */
  playNonce: number;
  seekNonce: number;
  playFromQueue: (trackIds: string[], startIndex?: number) => void;
  togglePlay: () => void;
  setIsPlaying: (isPlaying: boolean) => void;
  setProgressFromAudio: (seconds: number) => void;
  seekTo: (seconds: number) => void;
  seekBy: (delta: number) => void;
  setDuration: (seconds: number) => void;
  setVolume: (volume: number) => void;
  toggleMute: () => void;
  toggleShuffle: () => void;
  cycleRepeat: () => void;
  next: () => void;
  previous: () => void;
  handleEnded: () => void;
}

type PlayerPersisted = Pick<
  PlayerState,
  | "currentTrackId"
  | "progress"
  | "duration"
  | "volume"
  | "muted"
  | "queue"
  | "queueIndex"
  | "shuffle"
  | "repeatMode"
  | "recentTrackIds"
>;

const validTrackIds = new Set<string>(DEFAULT_QUEUE);
const defaultTrack = getTrack(DEFAULT_TRACK_ID)!;
const MAX_RECENT = 12;

const defaultRecent = DEFAULT_RECENT_TRACK_IDS.filter((id) => validTrackIds.has(id));

const persistedDefaults: PlayerPersisted = {
  currentTrackId: defaultTrack.id,
  progress: 0,
  duration: defaultTrack.duration,
  volume: 0.75,
  muted: false,
  queue: [...DEFAULT_QUEUE],
  queueIndex: 0,
  shuffle: false,
  repeatMode: "off",
  recentTrackIds: defaultRecent,
};

function uniqueValidTrackIds(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  const seen = new Set<string>();
  const result: string[] = [];
  for (const id of value) {
    if (typeof id === "string" && validTrackIds.has(id) && !seen.has(id)) {
      seen.add(id);
      result.push(id);
    }
  }
  return result;
}

/** Validate persisted player data. Any unusable field falls back to a safe default. */
function sanitizePlayer(raw: unknown): PlayerPersisted {
  if (!raw || typeof raw !== "object") return { ...persistedDefaults, queue: [...DEFAULT_QUEUE] };
  const data = raw as Record<string, unknown>;

  let queue = uniqueValidTrackIds(data.queue);
  if (queue.length === 0) queue = [...DEFAULT_QUEUE];

  const rawCurrent = typeof data.currentTrackId === "string" && validTrackIds.has(data.currentTrackId) ? data.currentTrackId : null;
  const rawQueueIndex =
    typeof data.queueIndex === "number" && Number.isInteger(data.queueIndex) ? data.queueIndex : 0;

  let currentTrackId: string;
  let queueIndex: number;
  if (rawCurrent) {
    currentTrackId = rawCurrent;
    if (queue.includes(rawCurrent)) {
      queueIndex =
        queue[rawQueueIndex] === rawCurrent ? rawQueueIndex : Math.max(0, queue.indexOf(rawCurrent));
    } else {
      // Keep the saved track playable even if the saved queue was edited elsewhere.
      queue = [rawCurrent, ...queue.filter((id) => id !== rawCurrent)];
      queueIndex = 0;
    }
  } else {
    queueIndex = rawQueueIndex >= 0 && rawQueueIndex < queue.length ? rawQueueIndex : 0;
    currentTrackId = queue[queueIndex];
  }

  const track = getTrack(currentTrackId) ?? defaultTrack;
  const duration = track.duration;
  const progress =
    typeof data.progress === "number" && Number.isFinite(data.progress)
      ? clamp(data.progress, 0, duration)
      : 0;
  const volume =
    typeof data.volume === "number" && Number.isFinite(data.volume) ? clamp(data.volume, 0, 1) : 0.75;
  const muted = typeof data.muted === "boolean" ? data.muted : false;
  const shuffle = typeof data.shuffle === "boolean" ? data.shuffle : false;
  const repeatMode: RepeatMode =
    data.repeatMode === "all" || data.repeatMode === "one" || data.repeatMode === "off"
      ? data.repeatMode
      : "off";
  const recent = uniqueValidTrackIds(data.recentTrackIds);
  const recentTrackIds = (recent.length > 0 ? recent : defaultRecent).slice(0, MAX_RECENT);

  return {
    currentTrackId,
    progress,
    duration,
    volume,
    muted,
    queue,
    queueIndex,
    shuffle,
    repeatMode,
    recentTrackIds,
  };
}

function withRecent(list: string[], trackId: string): string[] {
  return [trackId, ...list.filter((id) => id !== trackId)].slice(0, MAX_RECENT);
}

/** A shuffle order that starts with the current index, then visits every other index once. */
function buildShuffleOrder(queue: string[], startIndex: number): number[] {
  const rest = queue.map((_, index) => index).filter((index) => index !== startIndex);
  for (let i = rest.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [rest[i], rest[j]] = [rest[j], rest[i]];
  }
  return [startIndex, ...rest];
}

export const usePlayerStore = create<PlayerState>()(
  persist<PlayerState, [], [], PlayerPersisted>(
    (set, get) => ({
      ...persistedDefaults,
      isPlaying: false,
      shuffleOrder: [],
      shufflePosition: 0,
      playNonce: 0,
      seekNonce: 0,

      playFromQueue: (trackIds, startIndex = 0) => {
        const requested = trackIds[startIndex];
        const queue: string[] = [];
        for (const id of trackIds) {
          if (validTrackIds.has(id) && !queue.includes(id)) queue.push(id);
        }
        if (queue.length === 0) return;
        const startId = typeof requested === "string" && validTrackIds.has(requested) ? requested : queue[0];
        const queueIndex = Math.max(0, queue.indexOf(startId));
        const track = getTrack(startId);
        if (!track) return;

        const state = get();
        const sameTrack = state.currentTrackId === track.id;
        const shuffleOrder = state.shuffle ? buildShuffleOrder(queue, queueIndex) : [];
        set({
          currentTrackId: track.id,
          queue,
          queueIndex,
          progress: 0,
          duration: track.duration,
          isPlaying: true,
          playNonce: state.playNonce + 1,
          seekNonce: sameTrack ? state.seekNonce + 1 : state.seekNonce,
          shuffleOrder,
          shufflePosition: 0,
          recentTrackIds: withRecent(state.recentTrackIds, track.id),
        });
        if (sameTrack) seekAudioElement(0);
      },

      togglePlay: () => {
        const state = get();
        if (!state.currentTrackId) {
          get().playFromQueue(state.queue.length > 0 ? state.queue : DEFAULT_QUEUE, 0);
          return;
        }
        if (state.isPlaying) {
          set({ isPlaying: false });
        } else {
          set({ isPlaying: true, playNonce: state.playNonce + 1 });
        }
      },

      setIsPlaying: (isPlaying) => {
        if (!get().currentTrackId) return;
        set({ isPlaying });
      },

      setProgressFromAudio: (seconds) => {
        if (!Number.isFinite(seconds)) return;
        const { duration } = get();
        set({ progress: clamp(seconds, 0, duration > 0 ? duration : seconds) });
      },

      seekTo: (seconds) => {
        const state = get();
        if (!state.currentTrackId) return;
        const duration = state.duration > 0 ? state.duration : getTrack(state.currentTrackId)?.duration ?? 0;
        if (duration <= 0) return;
        const target = clamp(seconds, 0, duration);
        set({ progress: target, seekNonce: state.seekNonce + 1 });
        seekAudioElement(target);
      },

      seekBy: (delta) => {
        const state = get();
        state.seekTo(state.progress + delta);
      },

      setDuration: (seconds) => {
        if (!Number.isFinite(seconds) || seconds <= 0) return;
        const state = get();
        if (Math.abs(state.duration - seconds) < 0.01 && state.progress <= seconds) return;
        set({ duration: seconds, progress: clamp(state.progress, 0, seconds) });
      },

      setVolume: (volume) => {
        if (!Number.isFinite(volume)) return;
        set({ volume: clamp(volume, 0, 1), muted: false });
      },

      toggleMute: () => {
        const state = get();
        if (state.muted) {
          set({ muted: false });
        } else if (state.volume === 0) {
          set({ volume: 0.7, muted: false });
        } else {
          set({ muted: true });
        }
      },

      toggleShuffle: () => {
        const state = get();
        if (state.shuffle) {
          set({ shuffle: false, shuffleOrder: [], shufflePosition: 0 });
        } else {
          set({
            shuffle: true,
            shuffleOrder: buildShuffleOrder(state.queue, clamp(state.queueIndex, 0, Math.max(0, state.queue.length - 1))),
            shufflePosition: 0,
          });
        }
      },

      cycleRepeat: () => {
        const order: RepeatMode[] = ["off", "all", "one"];
        const state = get();
        const nextMode = order[(order.indexOf(state.repeatMode) + 1) % order.length];
        set({ repeatMode: nextMode });
      },

      next: () => {
        const state = get();
        if (state.queue.length === 0) return;

        let nextIndex: number | null = null;
        let nextOrder = state.shuffleOrder;
        let nextPosition = state.shufflePosition;
        const canWrap = state.repeatMode === "all" || state.repeatMode === "one";

        if (state.shuffle) {
          let order = state.shuffleOrder;
          let position = state.shufflePosition;
          const orderIsStale =
            order.length !== state.queue.length || order[position] !== state.queueIndex;
          if (orderIsStale) {
            order = buildShuffleOrder(state.queue, clamp(state.queueIndex, 0, state.queue.length - 1));
            position = 0;
          }
          if (position < order.length - 1) {
            position += 1;
            nextIndex = order[position];
          } else if (canWrap) {
            order = buildShuffleOrder(state.queue, state.queueIndex);
            position = order.length > 1 ? 1 : 0;
            nextIndex = order[position];
          }
          nextOrder = order;
          nextPosition = position;
        } else if (state.queueIndex < state.queue.length - 1) {
          nextIndex = state.queueIndex + 1;
        } else if (canWrap) {
          nextIndex = 0;
        }

        if (nextIndex === null) {
          // End of queue with repeat off: stop cleanly at the start of the current track.
          set({ isPlaying: false, progress: 0, seekNonce: state.seekNonce + 1 });
          seekAudioElement(0);
          return;
        }

        if (nextIndex === state.queueIndex) {
          // Only one track in the queue: restart it when repeat allows.
          set({
            progress: 0,
            isPlaying: true,
            playNonce: state.playNonce + 1,
            seekNonce: state.seekNonce + 1,
            shuffleOrder: nextOrder,
            shufflePosition: nextPosition,
          });
          seekAudioElement(0);
          return;
        }

        const andTrack = getTrack(state.queue[nextIndex]);
        if (!andTrack) return;
        set({
          queueIndex: nextIndex,
          currentTrackId: andTrack.id,
          progress: 0,
          duration: andTrack.duration,
          isPlaying: true,
          playNonce: state.playNonce + 1,
          shuffleOrder: nextOrder,
          shufflePosition: nextPosition,
          recentTrackIds: withRecent(state.recentTrackIds, andTrack.id),
        });
      },

      previous: () => {
        const state = get();
        if (state.queue.length === 0) return;

        // Standard player behaviour: restart the current track if it is more than 3 seconds in.
        if (state.progress > 3) {
          state.seekTo(0);
          return;
        }

        let prevIndex: number | null = null;
        let nextOrder = state.shuffleOrder;
        let nextPosition = state.shufflePosition;

        if (state.shuffle) {
          let order = state.shuffleOrder;
          let position = state.shufflePosition;
          const orderIsStale =
            order.length !== state.queue.length || order[position] !== state.queueIndex;
          if (orderIsStale) {
            order = buildShuffleOrder(state.queue, clamp(state.queueIndex, 0, state.queue.length - 1));
            position = 0;
          }
          if (position > 0) {
            position -= 1;
            prevIndex = order[position];
          } else if (state.repeatMode === "all") {
            position = order.length - 1;
            prevIndex = order[position];
          }
          nextOrder = order;
          nextPosition = position;
        } else if (state.queueIndex > 0) {
          prevIndex = state.queueIndex - 1;
        } else if (state.repeatMode === "all") {
          prevIndex = state.queue.length - 1;
        }

        if (prevIndex === null || prevIndex === state.queueIndex) {
          state.seekTo(0);
          return;
        }

        const prevTrack = getTrack(state.queue[prevIndex]);
        if (!prevTrack) return;
        set({
          queueIndex: prevIndex,
          currentTrackId: prevTrack.id,
          progress: 0,
          duration: prevTrack.duration,
          shuffleOrder: nextOrder,
          shufflePosition: nextPosition,
          recentTrackIds: withRecent(state.recentTrackIds, prevTrack.id),
        });
      },

      handleEnded: () => {
        const state = get();
        if (!state.currentTrackId) {
          set({ isPlaying: false });
          return;
        }
        if (state.repeatMode === "one") {
          set({
            progress: 0,
            isPlaying: true,
            playNonce: state.playNonce + 1,
            seekNonce: state.seekNonce + 1,
          });
          seekAudioElement(0);
          return;
        }
        state.next();
      },
    }),
    {
      name: "soniq-player-v1",
      version: 1,
      storage: createJSONStorage(() => safeLocalStorage),
      partialize: (state): PlayerPersisted => ({
        currentTrackId: state.currentTrackId,
        progress: state.progress,
        duration: state.duration,
        volume: state.volume,
        muted: state.muted,
        queue: state.queue,
        queueIndex: state.queueIndex,
        shuffle: state.shuffle,
        repeatMode: state.repeatMode,
        recentTrackIds: state.recentTrackIds,
      }),
      merge: (persisted, current) => {
        const clean = sanitizePlayer(persisted);
        return {
          ...current,
          ...clean,
          // Never auto-play after a restore, even if a previous session was playing.
          isPlaying: false,
          shuffleOrder: [],
          shufflePosition: 0,
          playNonce: 0,
          seekNonce: 0,
        };
      },
    },
  ),
);
