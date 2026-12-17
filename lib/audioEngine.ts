/**
 * A tiny bridge to the one <audio> element owned by useAudioController.
 * Stores call seekAudioElement for immediate seeks; the hook owns everything else.
 */
let audioElement: HTMLAudioElement | null = null;

export function registerAudioElement(element: HTMLAudioElement | null): void {
  audioElement = element;
}

export function seekAudioElement(seconds: number): void {
  if (!audioElement || !Number.isFinite(seconds)) return;
  const target = Math.max(0, seconds);
  try {
    const max = Number.isFinite(audioElement.duration) ? audioElement.duration : target;
    audioElement.currentTime = Math.min(target, max);
  } catch {
    // Metadata is not ready yet. The controller applies the pending seek on loadedmetadata.
  }
}
