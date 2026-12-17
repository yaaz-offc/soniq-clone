"use client";

import { Disc } from "lucide-react";
import EmptyState from "@/components/EmptyState";

export default function NotFound() {
  return (
    <div className="mx-auto max-w-2xl py-8 md:py-16">
      <EmptyState
        icon={Disc}
        title="This page slipped off the setlist"
        description="The link may be old, or the page may have moved. Head back to Home and keep listening."
        action={{ label: "Back to Home", href: "/" }}
      />
    </div>
  );
}
