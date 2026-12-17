"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { cn } from "@/lib/cn";
import { DEMO_PROFILE } from "@/lib/profile";
import Brand from "@/components/Brand";
import IconButton from "@/components/IconButton";

/** Top bar with mobile brand, desktop history buttons, demo status, and the profile link. */
export default function TopBar() {
  const router = useRouter();
  const pathname = usePathname();
  const onProfile = pathname === "/profile";

  return (
    <header className="sticky top-0 z-30 flex h-16 shrink-0 items-center justify-between gap-3 border-b border-white/[0.04] bg-bg/90 px-4 backdrop-blur-xl md:px-8">
      <div className="flex min-w-0 items-center gap-2">
        <div className="md:hidden">
          <Brand compact />
        </div>
        <div className="hidden items-center gap-1 md:flex">
          <IconButton label="Go back" onClick={() => router.back()}>
            <ChevronLeft className="h-5 w-5" aria-hidden="true" />
          </IconButton>
          <IconButton label="Go forward" onClick={() => router.forward()}>
            <ChevronRight className="h-5 w-5" aria-hidden="true" />
          </IconButton>
        </div>
      </div>

      <div className="flex shrink-0 items-center gap-2 md:gap-3">
        <span className="hidden items-center gap-2 rounded-full border border-white/10 bg-surface px-3 py-1.5 text-xs font-medium text-muted sm:inline-flex">
          <span className="h-1.5 w-1.5 rounded-full bg-primary" aria-hidden="true" />
          Soniq v1.0 · Local demo
        </span>
        <Link
          href="/profile"
          aria-label={`Open profile for ${DEMO_PROFILE.name}`}
          aria-current={onProfile ? "page" : undefined}
          title="Open profile"
          className="group flex h-11 w-11 items-center justify-center rounded-full transition-colors hover:bg-white/10"
        >
          <span
            aria-hidden="true"
            className={cn(
              "flex h-9 w-9 items-center justify-center rounded-full bg-[linear-gradient(135deg,#FF8A5B_0%,#D6428F_52%,#7C4DFF_100%)] text-xs font-extrabold tracking-tight text-white shadow-inner ring-1 ring-white/25 transition group-hover:ring-white/50",
              onProfile && "ring-2 ring-primary ring-offset-2 ring-offset-bg",
            )}
          >
            {DEMO_PROFILE.initials}
          </span>
        </Link>
      </div>
    </header>
  );
}
