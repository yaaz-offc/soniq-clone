import type { CoverTheme, CoverVariant } from "@/lib/types";

export const COVER_VARIANTS: CoverVariant[] = [
  "arcade",
  "orbit",
  "tide",
  "bloom",
  "prism",
  "lantern",
  "wave",
];

/** Original palettes for playlists created in the browser. */
export const USER_PLAYLIST_COVERS: CoverTheme[] = [
  { variant: "prism", from: "#FF7A59", via: "#D6428F", to: "#2A145C" },
  { variant: "wave", from: "#4ADED0", via: "#3A7BD5", to: "#111F48" },
  { variant: "lantern", from: "#FFD166", via: "#EF6F6C", to: "#3A1D4F" },
  { variant: "bloom", from: "#A8E063", via: "#2E9E6B", to: "#123B35" },
  { variant: "orbit", from: "#B8A1FF", via: "#5B6CFF", to: "#14163F" },
];

export function isCoverVariant(value: unknown): value is CoverVariant {
  return typeof value === "string" && (COVER_VARIANTS as string[]).includes(value);
}

export function isHexColor(value: unknown): value is string {
  return typeof value === "string" && /^#[0-9a-fA-F]{6}$/.test(value);
}

export function isCoverTheme(value: unknown): value is CoverTheme {
  if (!value || typeof value !== "object") return false;
  const cover = value as Record<string, unknown>;
  return isCoverVariant(cover.variant) && isHexColor(cover.from) && isHexColor(cover.via) && isHexColor(cover.to);
}

export function pickUserCover(seed: number): CoverTheme {
  const index = Math.abs(Math.trunc(seed)) % USER_PLAYLIST_COVERS.length;
  return { ...USER_PLAYLIST_COVERS[index] };
}
