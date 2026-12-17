"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Heart, Home, Library, Plus, Search } from "lucide-react";
import { useStoresHydrated } from "@/hooks/useStoresHydrated";
import { cn } from "@/lib/cn";
import { getAlbum, getArtist, getPlaylist, getTracksForPlaylist } from "@/lib/catalog";
import { trackCount } from "@/lib/format";
import type { CoverTheme } from "@/lib/types";
import { useLibraryStore } from "@/store/libraryStore";
import { useUiStore } from "@/store/uiStore";
import Brand from "@/components/Brand";
import CoverArt from "@/components/CoverArt";
import IconButton from "@/components/IconButton";

const navItems = [
  { href: "/", label: "Home", icon: Home },
  { href: "/search", label: "Search", icon: Search },
  { href: "/library", label: "Library", icon: Library },
];

interface Shortcut {
  href: string;
  title: string;
  subtitle: string;
  cover: CoverTheme;
}

function isActivePath(pathname: string, href: string): boolean {
  if (href === "/") return pathname === "/";
  return pathname === href || pathname.startsWith(`${href}/`);
}

/** Desktop-only 240px sidebar: primary nav, library shortcuts, and the build label. */
export default function Sidebar() {
  const pathname = usePathname();
  const hydrated = useStoresHydrated();
  const savedPlaylistIds = useLibraryStore((state) => state.savedPlaylistIds);
  const savedAlbumIds = useLibraryStore((state) => state.savedAlbumIds);
  const likedTrackIds = useLibraryStore((state) => state.likedTrackIds);
  const userPlaylists = useLibraryStore((state) => state.userPlaylists);
  const openCreatePlaylist = useUiStore((state) => state.openCreatePlaylist);

  const shortcuts: Shortcut[] = [];
  if (hydrated) {
    for (const playlist of userPlaylists) {
      shortcuts.push({
        href: `/playlist/${playlist.id}`,
        title: playlist.name,
        subtitle: `Playlist · ${trackCount(playlist.trackIds.length)}`,
        cover: playlist.cover,
      });
    }
    for (const playlistId of savedPlaylistIds) {
      const playlist = getPlaylist(playlistId);
      if (!playlist) continue;
      shortcuts.push({
        href: `/playlist/${playlist.id}`,
        title: playlist.title,
        subtitle: `Playlist · ${trackCount(getTracksForPlaylist(playlist.id).length)}`,
        cover: playlist.cover,
      });
    }
    for (const albumId of savedAlbumIds) {
      const album = getAlbum(albumId);
      if (!album) continue;
      shortcuts.push({
        href: `/album/${album.id}`,
        title: album.title,
        subtitle: `Album · ${getArtist(album.artistId)?.name ?? "Unknown artist"}`,
        cover: album.cover,
      });
    }
  }

  return (
    <aside
      aria-label="Sidebar"
      className="hidden min-h-0 flex-col gap-2 p-2 md:col-start-1 md:row-start-1 md:flex md:overflow-hidden"
    >
      <div className="shrink-0 rounded-lg bg-surface px-3 pb-3 pt-2">
        <Brand className="px-1.5" />
        <nav aria-label="Primary" className="mt-3">
          <ul className="space-y-1">
            {navItems.map((item) => {
              const active = isActivePath(pathname, item.href);
              const Icon = item.icon;
              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={active ? "page" : undefined}
                    className={cn(
                      "flex min-h-11 items-center gap-3.5 rounded-lg px-3 text-[15px] font-semibold transition-colors",
                      active ? "bg-elevated text-white" : "text-muted hover:bg-white/[0.05] hover:text-white",
                    )}
                  >
                    <Icon
                      className={cn("h-5 w-5 shrink-0", active ? "text-primary" : "text-current")}
                      strokeWidth={active ? 2.5 : 2}
                      aria-hidden="true"
                    />
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>
      </div>

      <div className="flex min-h-0 flex-1 flex-col rounded-lg bg-surface p-3">
        <div className="flex shrink-0 items-center justify-between gap-2">
          <h2 className="pl-1 text-[15px] font-bold tracking-tight text-white">Your Library</h2>
          <IconButton label="Create playlist" size="sm" onClick={() => openCreatePlaylist()}>
            <Plus className="h-5 w-5" aria-hidden="true" />
          </IconButton>
        </div>

        <p className="mt-2 flex shrink-0 items-center gap-2 rounded-lg bg-white/[0.04] px-3 py-2 text-xs text-muted">
          <Heart className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
          {hydrated ? `${likedTrackIds.length} liked ${likedTrackIds.length === 1 ? "track" : "tracks"}` : "Loading liked tracks"}
        </p>

        <nav aria-label="Library shortcuts" className="mt-3 min-h-0 flex-1 overflow-y-auto pr-0.5">
          {!hydrated ? (
            <div className="space-y-2 px-1" aria-hidden="true">
              <div className="h-12 animate-pulse rounded-lg bg-white/[0.05]" />
              <div className="h-12 animate-pulse rounded-lg bg-white/[0.05]" />
              <div className="h-12 animate-pulse rounded-lg bg-white/[0.05]" />
            </div>
          ) : shortcuts.length === 0 ? (
            <div className="rounded-lg border border-dashed border-white/10 px-3 py-4">
              <p className="text-sm font-semibold text-white">Your library is quiet.</p>
              <p className="mt-1 text-xs leading-5 text-muted">
                Save a playlist or album, or create your own, and it will show up here.
              </p>
            </div>
          ) : (
            <ul className="space-y-1">
              {shortcuts.map((item, index) => {
                const active = pathname === item.href;
                return (
                  <li key={`${item.href}-${index}`}>
                    <Link
                      href={item.href}
                      aria-current={active ? "page" : undefined}
                      className={cn(
                        "flex min-h-[52px] items-center gap-3 rounded-lg p-1.5 transition-colors",
                        active ? "bg-elevated" : "hover:bg-elevated",
                      )}
                    >
                      <CoverArt cover={item.cover} className="h-10 w-10 shrink-0 rounded-md" />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate text-sm font-semibold text-white" title={item.title}>
                          {item.title}
                        </span>
                        <span className="block truncate text-xs text-muted">{item.subtitle}</span>
                      </span>
                    </Link>
                  </li>
                );
              })}
            </ul>
          )}
        </nav>

        <div className="mt-3 shrink-0 border-t border-white/[0.07] pt-3 text-[11px] leading-4 text-muted">
          <p className="font-semibold text-white/85">Clone Hackathon build</p>
          <p className="mt-0.5">Soniq v1.0 · Local demo, no streaming</p>
        </div>
      </div>
    </aside>
  );
}
