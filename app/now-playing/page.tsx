import type { Metadata } from "next";
import NowPlayingPage from "@/components/NowPlayingPage";

export const metadata: Metadata = {
  title: "Now Playing",
};

export default function FullNowPlayingPage() {
  return <NowPlayingPage />;
}
