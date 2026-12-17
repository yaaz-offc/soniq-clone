import type { Metadata } from "next";
import ProfileView from "@/components/ProfileView";

export const metadata: Metadata = {
  title: "Profile",
  description: "Rowan Vale's local demo profile on Soniq.",
};

export default function ProfilePage() {
  return <ProfileView />;
}
