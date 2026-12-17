"use client";

import Link from "next/link";
import {
  BadgeCheck,
  CalendarDays,
  Disc3,
  Heart,
  Info,
  ListMusic,
  MapPin,
  Plus,
  Users,
} from "lucide-react";
import { useStoresHydrated } from "@/hooks/useStoresHydrated";
import {
  artists,
  catalogPlaylistToDisplay,
  getAlbum,
  getAlbumsForArtist,
  getArtist,
  getPlaylist,
  getTrack,
  getTracksForArtist,
  getTracksForPlaylist,
  resolveTracks,
  tracks as catalogTracks,
  userPlaylistToDisplay,
} from "@/lib/catalog";
import { trackCount } from "@/lib/format";
import { DEMO_PROFILE } from "@/lib/profile";
import { useLibraryStore } from "@/store/libraryStore";
import { usePlayerStore } from "@/store/playerStore";
import { useUiStore } from "@/store/uiStore";
import Card from "@/components/Card";
import CoverArt from "@/components/CoverArt";
import EmptyState from "@/components/EmptyState";
import PageSkeleton from "@/components/PageSkeleton";
import SectionHeader from "@/components/SectionHeader";
import TrackList from "@/components/TrackList";

const DETAIL_ROWS = [
  { label: "Plan", value: DEMO_PROFILE.plan },
  { label: "Username", value: `@${DEMO_PROFILE.handle}` },
  { label: "Location", value: DEMO_PROFILE.location },
  { label: "Member since", value: DEMO_PROFILE.joined },
  { label: "Contact", value: DEMO_PROFILE.email },
  { label: "Profile visibility", value: "Public demo profile" },
];

/** Spotify-style local profile: banner, avatar, bio, stats, public playlists, top tracks, and details. */
export default function ProfileView() {
  const hydrated = useStoresHydrated();
  const booting = useUiStore((state) => state.isBooting);
  const openCreatePlaylist = useUiStore((state) => state.openCreatePlaylist);

  const userPlaylists = useLibraryStore((state) => state.userPlaylists);
  const savedPlaylistIds = useLibraryStore((state) => state.savedPlaylistIds);
  const savedAlbumIds = useLibraryStore((state) => state.savedAlbumIds);
  const likedTrackIds = useLibraryStore((state) => state.likedTrackIds);

  const recentTrackIds = usePlayerStore((state) => state.recentTrackIds);
  const playFromQueue = usePlayerStore((state) => state.playFromQueue);

  if (!hydrated || booting) {
    return <PageSkeleton variant="profile" />;
  }

  const likedTracks = likedTrackIds.flatMap((id) => {
    const track = getTrack(id);
    return track ? [track] : [];
  });
  const savedAlbums = savedAlbumIds.flatMap((id) => {
    const album = getAlbum(id);
    return album ? [album] : [];
  });
  const recentTracks = recentTrackIds.flatMap((id) => {
    const track = getTrack(id);
    return track ? [track] : [];
  });

  const userPlaylistCards = userPlaylists.map((playlist) => ({
    display: userPlaylistToDisplay(playlist),
    queue: resolveTracks(playlist.trackIds).map((track) => track.id),
  }));
  const savedPlaylistCards = savedPlaylistIds.flatMap((id) => {
    const playlist = getPlaylist(id);
    if (!playlist) return [];
    return [
      {
        display: catalogPlaylistToDisplay(playlist),
        queue: getTracksForPlaylist(playlist.id).map((track) => track.id),
      },
    ];
  });
  const profilePlaylists = [...userPlaylistCards, ...savedPlaylistCards];

  const topTracksSource = likedTracks.length > 0 ? likedTracks : recentTracks.length > 0 ? recentTracks : catalogTracks;
  const topTracks = topTracksSource.slice(0, 5);
  const topQueue = topTracks.map((track) => track.id);

  const artistIds: string[] = [];
  const addArtist = (artistId: string | undefined) => {
    if (artistId && !artistIds.includes(artistId) && artistIds.length < 4) artistIds.push(artistId);
  };
  likedTracks.forEach((track) => addArtist(track.artistId));
  savedAlbums.forEach((album) => addArtist(album.artistId));
  profilePlaylists.forEach(({ queue }) => queue.forEach((id) => addArtist(getTrack(id)?.artistId)));
  recentTracks.forEach((track) => addArtist(track.artistId));
  if (artistIds.length === 0) artists.slice(0, 4).forEach((artist) => addArtist(artist.id));

  const profileArtists = artistIds.flatMap((id) => {
    const artist = getArtist(id);
    return artist ? [artist] : [];
  });

  const stats = [
    { label: "Public playlists", value: profilePlaylists.length },
    { label: "Followers", value: DEMO_PROFILE.followers },
    { label: "Following", value: DEMO_PROFILE.following },
  ];

  const snapshot = [
    { label: "Liked tracks", value: likedTracks.length, icon: Heart },
    { label: "Saved albums", value: savedAlbums.length, icon: Disc3 },
    { label: "Public playlists", value: profilePlaylists.length, icon: ListMusic },
    { label: "Artists in rotation", value: profileArtists.length, icon: Users },
  ];

  return (
    <div className="mx-auto w-full max-w-6xl space-y-9 md:space-y-12">
      <section
        aria-labelledby="profile-name"
        className="overflow-hidden rounded-2xl border border-white/[0.07] bg-surface shadow-2xl shadow-black/20"
      >
        <div className="relative h-36 sm:h-44 md:h-56">
          <CoverArt cover={DEMO_PROFILE.banner} className="absolute inset-0 h-full w-full" />
          <div
            aria-hidden="true"
            className="absolute inset-0 bg-[linear-gradient(to_top,rgba(24,24,24,0.98)_0%,rgba(24,24,24,0.4)_46%,rgba(24,24,24,0.05)_100%)]"
          />
          <div className="absolute left-4 top-4 flex flex-wrap items-center gap-2 sm:left-6 sm:top-5 md:left-8">
            <span className="inline-flex items-center gap-1.5 rounded-full border border-white/20 bg-black/30 px-3 py-1 text-[11px] font-bold uppercase tracking-[0.14em] text-white backdrop-blur-md">
              <BadgeCheck className="h-3.5 w-3.5 text-primary" aria-hidden="true" />
              {DEMO_PROFILE.plan}
            </span>
            <span className="inline-flex items-center rounded-full border border-white/15 bg-black/25 px-3 py-1 text-[11px] font-semibold text-white/85 backdrop-blur-md">
              Demo profile
            </span>
          </div>
        </div>

        <div className="relative px-4 pb-6 sm:px-6 md:px-8 md:pb-8">
          <div className="-mt-12 flex flex-col gap-4 sm:-mt-16 sm:flex-row sm:items-end sm:gap-6">
            <div
              aria-hidden="true"
              className="flex h-24 w-24 shrink-0 items-center justify-center rounded-full bg-[linear-gradient(135deg,#FF8A5B_0%,#D6428F_52%,#7C4DFF_100%)] text-3xl font-black tracking-tight text-white shadow-2xl shadow-black/50 ring-4 ring-surface sm:h-32 sm:w-32 sm:text-4xl"
            >
              {DEMO_PROFILE.initials}
            </div>

            <div className="min-w-0 flex-1 sm:pb-1">
              <p className="text-[11px] font-bold uppercase tracking-[0.2em] text-primary">Profile</p>
              <h1
                id="profile-name"
                className="mt-1 truncate text-3xl font-black tracking-[-0.03em] text-white md:text-4xl"
                title={DEMO_PROFILE.name}
              >
                {DEMO_PROFILE.name}
              </h1>
              <p className="mt-1 truncate text-sm text-muted">@{DEMO_PROFILE.handle}</p>
            </div>

            <div className="flex flex-wrap gap-2 sm:pb-1">
              <button
                type="button"
                onClick={() => openCreatePlaylist()}
                className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-primary px-5 text-sm font-bold text-black transition-colors hover:bg-[#1ed760]"
              >
                <Plus className="h-[18px] w-[18px]" aria-hidden="true" />
                Create playlist
              </button>
              <Link
                href="/search"
                className="inline-flex h-11 items-center justify-center rounded-full border border-white/15 px-5 text-sm font-semibold text-white transition-colors hover:border-white/40 hover:bg-white/[0.06]"
              >
                Find music
              </Link>
            </div>
          </div>

          <p className="mt-5 max-w-2xl text-sm leading-6 text-white/85 md:text-base">{DEMO_PROFILE.bio}</p>

          <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-muted">
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4" aria-hidden="true" />
              {DEMO_PROFILE.location}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays className="h-4 w-4" aria-hidden="true" />
              Joined {DEMO_PROFILE.joined}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <BadgeCheck className="h-4 w-4" aria-hidden="true" />
              {DEMO_PROFILE.plan}
            </span>
          </div>

          <dl className="mt-5 flex flex-wrap gap-2" aria-label="Profile statistics">
            {stats.map((stat) => (
              <div
                key={stat.label}
                className="inline-flex items-center gap-2 rounded-full border border-white/[0.08] bg-white/[0.04] px-4 py-2"
              >
                <dt className="text-xs text-muted">{stat.label}</dt>
                <dd className="text-sm font-bold tabular-nums text-white">{stat.value.toLocaleString("en-US")}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section aria-labelledby="profile-playlists-heading">
        <SectionHeader
          id="profile-playlists-heading"
          title="Public playlists"
          subtitle={
            profilePlaylists.length > 0
              ? "Mixes on this profile: playlists you made and editorial playlists you saved."
              : "Playlists you make or save will appear here."
          }
          action={profilePlaylists.length > 0 ? { label: "Open library", href: "/library" } : undefined}
        />
        {profilePlaylists.length === 0 ? (
          <EmptyState
            icon={ListMusic}
            title="No public playlists yet"
            description="Create a playlist of your own, or save an editorial mix from Home and Search. It will show up here."
            action={{ label: "Create playlist", onClick: () => openCreatePlaylist() }}
          />
        ) : (
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
            {profilePlaylists.map(({ display, queue }, index) => (
              <Card
                key={`${display.id}-${index}`}
                href={`/playlist/${display.id}`}
                title={display.title}
                subtitle={display.description}
                meta={
                  display.isUser
                    ? `Made by you · ${trackCount(queue.length)}`
                    : `${display.owner} · ${trackCount(queue.length)}`
                }
                cover={display.cover}
                onPlay={queue.length > 0 ? () => playFromQueue(queue, 0) : undefined}
                playLabel={`Play ${display.title}`}
              />
            ))}
          </div>
        )}
      </section>

      <section aria-labelledby="profile-tracks-heading">
        <SectionHeader
          id="profile-tracks-heading"
          title="Top tracks this month"
          subtitle={
            likedTracks.length > 0
              ? "The tracks you liked on this device, newest first."
              : "A few recent plays from your listening history."
          }
        />
        <TrackList tracks={topTracks} queue={topQueue} label="Profile top tracks" />
      </section>

      <section aria-labelledby="profile-artists-heading">
        <SectionHeader
          id="profile-artists-heading"
          title="Artists in your rotation"
          subtitle="Pulled from the playlists, albums, and tracks on this profile."
        />
        <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 md:gap-4 lg:grid-cols-4">
          {profileArtists.map((artist) => {
            const firstAlbum = getAlbumsForArtist(artist.id)[0];
            const queue = getTracksForArtist(artist.id).map((track) => track.id);
            return (
              <Card
                key={artist.id}
                href={firstAlbum ? `/album/${firstAlbum.id}` : "/search"}
                title={artist.name}
                subtitle={artist.genres.join(" · ")}
                meta={firstAlbum ? `Album: ${firstAlbum.title}` : "Artist"}
                cover={artist.cover}
                round
                onPlay={queue.length > 0 ? () => playFromQueue(queue, 0) : undefined}
                playLabel={`Play ${artist.name}`}
              />
            );
          })}
        </div>
      </section>

      <section aria-labelledby="profile-about-heading" className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="rounded-xl border border-white/[0.07] bg-surface p-5 md:p-6">
          <h2 id="profile-about-heading" className="text-xl font-bold tracking-tight text-white md:text-2xl">
            About {DEMO_PROFILE.name.split(" ")[0]}
          </h2>
          <p className="mt-1 text-sm text-muted">Profile details for this local preview.</p>
          <dl className="mt-4 divide-y divide-white/[0.07] text-sm">
            {DETAIL_ROWS.map((row) => (
              <div key={row.label} className="flex items-center justify-between gap-4 py-3">
                <dt className="shrink-0 text-muted">{row.label}</dt>
                <dd className="min-w-0 truncate text-right font-medium text-white" title={row.value}>
                  {row.value}
                </dd>
              </div>
            ))}
          </dl>
        </div>

        <div className="flex flex-col gap-4">
          <div className="rounded-xl border border-white/[0.07] bg-surface p-5 md:p-6">
            <h2 className="text-xl font-bold tracking-tight text-white md:text-2xl">Listening snapshot</h2>
            <p className="mt-1 text-sm text-muted">Live counts from this browser.</p>
            <dl className="mt-4 grid grid-cols-2 gap-3">
              {snapshot.map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="rounded-lg bg-elevated p-4">
                    <dt className="flex items-center gap-2 text-xs text-muted">
                      <Icon className="h-4 w-4 text-primary" aria-hidden="true" />
                      {item.label}
                    </dt>
                    <dd className="mt-2 text-2xl font-black tabular-nums tracking-tight text-white">{item.value}</dd>
                  </div>
                );
              })}
            </dl>
          </div>

          <div className="flex items-start gap-3 rounded-xl border border-primary/20 bg-primary/[0.06] p-4 text-sm leading-6 text-white/80">
            <Info className="mt-0.5 h-5 w-5 shrink-0 text-primary" aria-hidden="true" />
            <p>
              <span className="font-semibold text-white">Local preview.</span> Soniq v1.0 has no sign-in. This
              profile is a demo and does not send data anywhere.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}

