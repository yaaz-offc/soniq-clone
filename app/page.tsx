import type { Metadata } from "next";
import HomeView from "@/components/HomeView";

export const metadata: Metadata = {
  title: { absolute: "Home · Soniq" },
};

export default function HomePage() {
  return <HomeView />;
}
