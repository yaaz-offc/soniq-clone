"use client";

import { useRef } from "react";
import { useAudioController } from "@/hooks/useAudioController";

/** Mounts the app's one and only audio element. All playback goes through this controller. */
export default function AudioController() {
  const audioRef = useRef<HTMLAudioElement | null>(null);
  useAudioController(audioRef);
  return <audio ref={audioRef} preload="metadata" data-soniq-audio="true" />;
}
