"use client";

import { useId, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import type { CoverTheme, CoverVariant } from "@/lib/types";

interface CoverArtProps {
  cover: CoverTheme;
  /** Accessible name. Leave empty when the cover is decorative next to a text link. */
  alt?: string;
  className?: string;
}

/**
 * Original SVG cover art. Every sleeve is a palette plus one geometric motif;
 * no external images, logos or production artwork are used.
 */
function motif(variant: CoverVariant): ReactNode {
  switch (variant) {
    case "arcade":
      return (
        <g>
          <circle cx="140" cy="66" r="42" fill="#FFE08A" fillOpacity="0.94" />
          <circle cx="140" cy="66" r="28" fill="#FF9B71" fillOpacity="0.55" />
          <path
            d="M0 126 L42 98 L80 116 L120 82 L162 102 L200 68 V106 L162 136 L120 116 L80 150 L42 132 L0 160 Z"
            fill="#26104F"
            fillOpacity="0.6"
          />
          <g stroke="#1A0B2E" strokeOpacity="0.55" strokeWidth="2">
            <path d="M0 138 H200 M0 154 H200 M0 172 H200 M0 192 H200" />
            <path d="M100 132 L48 200 M100 132 L78 200 M100 132 L100 200 M100 132 L132 200 M100 132 L160 200" />
          </g>
          <rect x="164" y="20" width="8" height="8" fill="#fff" fillOpacity="0.85" />
          <rect x="176" y="32" width="4" height="4" fill="#fff" fillOpacity="0.55" />
        </g>
      );
    case "orbit":
      return (
        <g>
          <circle cx="100" cy="102" r="48" fill="#FFE6A8" fillOpacity="0.95" />
          <path d="M100 54 A48 48 0 0 1 148 102 A48 48 0 0 1 100 150 Z" fill="#FFB56B" fillOpacity="0.45" />
          <ellipse
            cx="100"
            cy="102"
            rx="84"
            ry="24"
            fill="none"
            stroke="#fff"
            strokeOpacity="0.78"
            strokeWidth="6"
            transform="rotate(-24 100 102)"
          />
          <circle cx="32" cy="40" r="3" fill="#fff" fillOpacity="0.85" />
          <circle cx="170" cy="42" r="4" fill="#fff" fillOpacity="0.6" />
          <circle cx="176" cy="150" r="2.5" fill="#fff" fillOpacity="0.7" />
          <path d="M24 154 h8 v8 h-8 z M44 136 h4 v4 h-4 z" fill="#fff" fillOpacity="0.45" />
        </g>
      );
    case "tide":
      return (
        <g>
          <circle cx="134" cy="62" r="34" fill="#FFE3A3" fillOpacity="0.94" />
          <path d="M0 126 C36 106 62 146 98 130 C134 114 160 142 200 118 V200 H0 Z" fill="#FFE3A3" fillOpacity="0.2" />
          <path d="M0 146 C40 126 66 162 106 144 C142 128 168 156 200 138 V200 H0 Z" fill="#FFE3A3" fillOpacity="0.34" />
          <path d="M0 166 C46 146 74 182 118 164 C150 151 172 170 200 156 V200 H0 Z" fill="#FFE3A3" fillOpacity="0.55" />
          <path d="M20 88 q14 -12 28 0 M54 74 q10 -8 20 0" stroke="#fff" strokeOpacity="0.6" fill="none" strokeWidth="3" strokeLinecap="round" />
          <circle cx="164" cy="112" r="3" fill="#fff" fillOpacity="0.65" />
        </g>
      );
    case "bloom":
      return (
        <g>
          <g transform="translate(100 102)">
            {[0, 60, 120, 180, 240, 300].map((angle) => (
              <ellipse key={angle} cx="0" cy="-42" rx="22" ry="36" fill="#FFF2B8" fillOpacity="0.8" transform={`rotate(${angle})`} />
            ))}
            <circle r="23" fill="#1D5A4A" fillOpacity="0.95" />
            <circle r="9" fill="#FFE08A" />
          </g>
          <path d="M0 184 C40 156 60 178 100 166 C140 154 166 176 200 154" stroke="#fff" strokeOpacity="0.4" fill="none" strokeWidth="5" strokeLinecap="round" />
          <circle cx="34" cy="44" r="4" fill="#fff" fillOpacity="0.55" />
          <circle cx="166" cy="36" r="6" fill="#fff" fillOpacity="0.35" />
        </g>
      );
    case "prism":
      return (
        <g>
          <path d="M0 0 H84 L0 120 Z" fill="#fff" fillOpacity="0.14" />
          <path d="M26 200 L92 66 L128 200 Z" fill="#FFE7A8" fillOpacity="0.92" />
          <path d="M92 66 L128 200 L164 200 L116 66 Z" fill="#fff" fillOpacity="0.3" />
          <g stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5">
            <path d="M0 142 L200 42 M0 166 L200 66 M0 190 L200 90" />
          </g>
          <circle cx="158" cy="46" r="18" fill="none" stroke="#fff" strokeWidth="5" strokeOpacity="0.65" />
          <circle cx="158" cy="46" r="5" fill="#FFE7A8" fillOpacity="0.9" />
        </g>
      );
    case "lantern":
      return (
        <g>
          <path d="M0 0 H200 V30 C150 54 56 54 0 30 Z" fill="#0B0F33" fillOpacity="0.5" />
          <g stroke="#fff" strokeOpacity="0.35" strokeWidth="1.5">
            <path d="M53 34 V68 M102 40 V80 M151 34 V66" />
          </g>
          <rect x="34" y="68" width="42" height="58" rx="20" fill="#FFD98A" fillOpacity="0.94" />
          <rect x="85" y="80" width="44" height="64" rx="22" fill="#FFA8C9" fillOpacity="0.9" />
          <rect x="136" y="66" width="38" height="54" rx="19" fill="#FFE6A8" fillOpacity="0.84" />
          <rect x="49" y="58" width="12" height="10" rx="2" fill="#fff" fillOpacity="0.75" />
          <rect x="101" y="70" width="12" height="10" rx="2" fill="#fff" fillOpacity="0.75" />
          <rect x="149" y="56" width="12" height="10" rx="2" fill="#fff" fillOpacity="0.75" />
          <circle cx="44" cy="156" r="2.5" fill="#fff" fillOpacity="0.7" />
          <circle cx="164" cy="158" r="3.5" fill="#fff" fillOpacity="0.55" />
          <circle cx="104" cy="170" r="2" fill="#fff" fillOpacity="0.6" />
        </g>
      );
    case "wave":
    default:
      return (
        <g>
          <circle cx="62" cy="58" r="30" fill="#FFE7A8" fillOpacity="0.94" />
          <g fill="none" stroke="#fff" strokeWidth="8" strokeLinecap="round">
            <path d="M-10 108 C30 74 56 142 96 108 C136 74 160 142 210 106" strokeOpacity="0.4" />
            <path d="M-10 136 C30 102 56 170 96 136 C136 102 160 170 210 134" strokeOpacity="0.66" />
            <path d="M-10 164 C30 130 56 198 96 164 C136 130 160 198 210 162" strokeOpacity="0.9" />
          </g>
          <circle cx="166" cy="40" r="4" fill="#fff" fillOpacity="0.65" />
        </g>
      );
  }
}

export default function CoverArt({ cover, alt, className }: CoverArtProps) {
  const rawId = useId();
  const safeId = rawId.replace(/[^a-zA-Z0-9_-]/g, "");
  const backgroundId = `cover-bg-${safeId}`;
  const glowId = `cover-glow-${safeId}`;
  const labelled = Boolean(alt);

  return (
    <svg
      viewBox="0 0 200 200"
      preserveAspectRatio="xMidYMid slice"
      role={labelled ? "img" : undefined}
      aria-label={labelled ? alt : undefined}
      aria-hidden={labelled ? undefined : true}
      focusable="false"
      className={cn("block select-none", className)}
    >
      <defs>
        <linearGradient id={backgroundId} x1="0" y1="0" x2="1" y2="1">
          <stop offset="0" stopColor={cover.from} />
          <stop offset="0.55" stopColor={cover.via} />
          <stop offset="1" stopColor={cover.to} />
        </linearGradient>
        <radialGradient id={glowId} cx="0.24" cy="0.16" r="0.85">
          <stop offset="0" stopColor="#ffffff" stopOpacity="0.35" />
          <stop offset="0.55" stopColor="#ffffff" stopOpacity="0" />
        </radialGradient>
      </defs>
      <rect width="200" height="200" fill={`url(#${backgroundId})`} />
      <rect width="200" height="200" fill={`url(#${glowId})`} />
      {motif(cover.variant)}
      <rect x="0.75" y="0.75" width="198.5" height="198.5" fill="none" stroke="#ffffff" strokeOpacity="0.14" strokeWidth="1.5" />
    </svg>
  );
}
