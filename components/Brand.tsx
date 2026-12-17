import Link from "next/link";
import { cn } from "@/lib/cn";

interface BrandProps {
  compact?: boolean;
  className?: string;
}

/** Soniq wordmark and original pulse-wave mark. */
export default function Brand({ compact = false, className }: BrandProps) {
  return (
    <Link
      href="/"
      aria-label="Soniq home"
      className={cn("inline-flex min-h-11 items-center gap-2.5 rounded-lg text-white", className)}
    >
      <svg viewBox="0 0 32 32" aria-hidden="true" focusable="false" className={cn("shrink-0", compact ? "h-7 w-7" : "h-8 w-8")}>
        <defs>
          <linearGradient id="soniq-mark" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#35E27A" />
            <stop offset="1" stopColor="#128A45" />
          </linearGradient>
        </defs>
        <rect x="2" y="2" width="28" height="28" rx="9" fill="url(#soniq-mark)" />
        <path
          d="M7.5 16h3l2.2-6.2 3.7 12.4 2.4-8.4 1.7 2.2h4"
          fill="none"
          stroke="#06170C"
          strokeWidth="2.3"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className="relative inline-flex items-baseline">
        <span className={cn("font-extrabold tracking-[-0.045em]", compact ? "text-xl" : "text-[22px]")}>Soniq</span>
        <span
          aria-hidden="true"
          className="ml-0.5 inline-block h-1.5 w-1.5 rounded-full bg-primary"
        />
      </span>
    </Link>
  );
}
