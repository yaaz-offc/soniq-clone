import type { Metadata } from "next";
import { albums, getAlbum, getArtist } from "@/lib/catalog";
import CollectionView from "@/components/CollectionView";

interface AlbumPageProps {
  params: Promise<{ id: string }>;
}

export const dynamicParams = true;

export function generateStaticParams() {
  return albums.map((album) => ({ id: album.id }));
}

export async function generateMetadata({ params }: AlbumPageProps): Promise<Metadata> {
  const { id } = await params;
  const album = getAlbum(id);
  if (!album) return { title: "Album" };
  const artist = getArtist(album.artistId);
  return {
    title: album.title,
    description: `${album.title} by ${artist?.name ?? "Unknown artist"} — ${album.description}`,
  };
}

export default async function AlbumPage({ params }: AlbumPageProps) {
  const { id } = await params;
  return <CollectionView kind="album" id={id} />;
}
