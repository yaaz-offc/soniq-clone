import type { Metadata } from "next";
import { getPlaylist, playlists } from "@/lib/catalog";
import CollectionView from "@/components/CollectionView";

interface PlaylistPageProps {
  params: Promise<{ id: string }>;
}

export const dynamicParams = true;

/** Catalog playlists are pre-rendered; user-created playlists resolve on the client after hydration. */
export function generateStaticParams() {
  return playlists.map((playlist) => ({ id: playlist.id }));
}

export async function generateMetadata({ params }: PlaylistPageProps): Promise<Metadata> {
  const { id } = await params;
  const playlist = getPlaylist(id);
  return {
    title: playlist ? playlist.title : "Playlist",
    description: playlist?.description,
  };
}

export default async function PlaylistPage({ params }: PlaylistPageProps) {
  const { id } = await params;
  return <CollectionView kind="playlist" id={id} />;
}
