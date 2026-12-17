"use client";

import { useCallback, useEffect, useRef, type RefObject } from "react";
import { registerAudioElement } from "@/lib/audioEngine";
import { getTrack } from "@/lib/catalog";
import { clamp } from "@/lib/format";
import { usePlayerStore } from "@/store/playerStore";
import { useUiStore } from "@/store/uiStore";
import { useStoresHydrated } from "@/hooks/useStoresHydrated";

/**
 * Owns the only <audio> element in the app.
 * Store state is the source of truth for which track plays, play/pause, volume and seeks.
 */
export function useAudioController(audioRef: RefObject<HTMLAudioElement | null>): void {
  const hydrated = useStoresHydrated();
  const currentTrackId = usePlayerStore((state) => state.currentTrackId);
  const isPlaying = usePlayerStore((state) => state.isPlaying);
  const playNonce = usePlayerStore((state) => state.playNonce);
  const seekNonce = usePlayerStore((state) => state.seekNonce);
  const volume = usePlayerStore((state) => state.volume);
  const muted = usePlayerStore((state) => state.muted);

  const track = currentTrackId ? getTrack(currentTrackId) : undefined;
  const trackId = track?.id ?? null;

  const loadedTrackRef = useRef<string | null>(null);
  const pendingSeekRef = useRef<number | null>(null);
  const lastErrorRef = useRef<{ id: string; at: number } | null>(null);

  const reportError = useCallback((failedId: string, title: string) => {
    const now = Date.now();
    const last = lastErrorRef.current;
    if (last && last.id === failedId && now - last.at < 2000) return;
    lastErrorRef.current = { id: failedId, at: now };

    const player = usePlayerStore.getState();
    if (player.currentTrackId === failedId) player.setIsPlaying(false);
    useUiStore
      .getState()
      .addToast(`Can't play "${title}". The audio file is missing or unreadable.`, "error");
  }, []);

  // Register the single audio element and its DOM listeners once.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio) return;
    registerAudioElement(audio);

    const onLoadedMetadata = () => {
      const store = usePlayerStore.getState();
      const id = store.currentTrackId;
      if (!id || id !== loadedTrackRef.current) return;
      const actual = Number.isFinite(audio.duration) && audio.duration > 0 ? audio.duration : null;
      if (actual) store.setDuration(actual);
      const pending = pendingSeekRef.current ?? store.progress;
      const target = clamp(pending, 0, actual ?? Math.max(pending, 0));
      try {
        audio.currentTime = target;
      } catch {
        // Some browsers reject an early seek. The next metadata event retries.
      }
      pendingSeekRef.current = null;
    };

    const onDurationChange = () => {
      const store = usePlayerStore.getState();
      if (
        Number.isFinite(audio.duration) &&
        audio.duration > 0 &&
        store.currentTrackId === loadedTrackRef.current
      ) {
        store.setDuration(audio.duration);
      }
    };

    const onTimeUpdate = () => {
      const store = usePlayerStore.getState();
      if (store.currentTrackId === loadedTrackRef.current) {
        store.setProgressFromAudio(audio.currentTime);
      }
    };

    const onEnded = () => {
      const store = usePlayerStore.getState();
      if (store.currentTrackId === loadedTrackRef.current) store.handleEnded();
    };

    const onError = () => {
      const store = usePlayerStore.getState();
      const id = store.currentTrackId;
      if (!id || id !== loadedTrackRef.current) return;
      const failedTrack = getTrack(id);
      if (failedTrack) reportError(failedTrack.id, failedTrack.title);
    };

    audio.addEventListener("loadedmetadata", onLoadedMetadata);
    audio.addEventListener("durationchange", onDurationChange);
    audio.addEventListener("timeupdate", onTimeUpdate);
    audio.addEventListener("ended", onEnded);
    audio.addEventListener("error", onError);

    return () => {
      audio.removeEventListener("loadedmetadata", onLoadedMetadata);
      audio.removeEventListener("durationchange", onDurationChange);
      audio.removeEventListener("timeupdate", onTimeUpdate);
      audio.removeEventListener("ended", onEnded);
      audio.removeEventListener("error", onError);
      registerAudioElement(null);
    };
  }, [audioRef, reportError]);

  // Load a new source when the current track changes. No auto-play happens here.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !hydrated) return;

    if (!track) {
      audio.pause();
      audio.removeAttribute("src");
      audio.load();
      loadedTrackRef.current = null;
      pendingSeekRef.current = null;
      return;
    }

    if (loadedTrackRef.current === track.id) return;

    const store = usePlayerStore.getState();
    loadedTrackRef.current = track.id;
    pendingSeekRef.current = clamp(store.progress, 0, track.duration);
    store.setDuration(track.duration);
    audio.pause();
    audio.src = track.audioSrc;
    audio.load();
  }, [audioRef, hydrated, track]);

  // Play or pause the loaded source. playNonce lets the same track restart.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !hydrated) return;

    if (!trackId || !isPlaying) {
      audio.pause();
      return;
    }

    const playPromise = audio.play();
    if (playPromise) {
      playPromise.catch((error: unknown) => {
        const name = error instanceof DOMException ? error.name : "";
        if (name === "AbortError") return;
        const failedTrack = getTrack(trackId);
        if (failedTrack) reportError(failedTrack.id, failedTrack.title);
      });
    }
  }, [audioRef, hydrated, trackId, isPlaying, playNonce, reportError]);

  // Keep the element volume in sync, including mute.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !hydrated) return;
    audio.volume = clamp(volume, 0, 1);
    audio.muted = muted;
  }, [audioRef, hydrated, volume, muted]);

  // Apply seeks immediately when metadata is ready, otherwise queue them for loadedmetadata.
  useEffect(() => {
    const audio = audioRef.current;
    if (!audio || !hydrated) return;
    const store = usePlayerStore.getState();
    if (!store.currentTrackId || loadedTrackRef.current !== store.currentTrackId) return;

    if (audio.readyState >= 1) {
      try {
        audio.currentTime = clamp(store.progress, 0, store.duration);
      } catch {
        pendingSeekRef.current = store.progress;
      }
      pendingSeekRef.current = null;
    } else {
      pendingSeekRef.current = store.progress;
    }
  }, [audioRef, hydrated, seekNonce]);
}
