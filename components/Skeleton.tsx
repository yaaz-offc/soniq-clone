import { cn } from "@/lib/cn";

interface SkeletonProps {
  className?: string;
}

/** Pulsing placeholder block. Motion is removed under prefers-reduced-motion by globals.css. */
export default function Skeleton({ className }: SkeletonProps) {
  return <div aria-hidden="true" className={cn("animate-pulse rounded-lg bg-white/[0.07]", className)} />;
}
