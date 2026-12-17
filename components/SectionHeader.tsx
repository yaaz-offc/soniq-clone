import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { cn } from "@/lib/cn";

interface SectionHeaderProps {
  title: string;
  subtitle?: string;
  action?: { label: string; href: string };
  className?: string;
  id?: string;
}

/** Heading row for content sections. */
export default function SectionHeader({ title, subtitle, action, className, id }: SectionHeaderProps) {
  return (
    <div className={cn("mb-4 flex items-end justify-between gap-4 md:mb-5", className)}>
      <div className="min-w-0">
        <h2 id={id} className="truncate text-xl font-bold tracking-tight text-white md:text-2xl">
          {title}
        </h2>
        {subtitle ? <p className="mt-1 line-clamp-2 text-sm text-muted">{subtitle}</p> : null}
      </div>
      {action ? (
        <Link
          href={action.href}
          className="inline-flex min-h-11 shrink-0 items-center gap-1.5 rounded-full px-2 text-sm font-semibold text-muted transition-colors hover:text-white"
        >
          {action.label}
          <ArrowRight className="h-4 w-4" aria-hidden="true" />
        </Link>
      ) : null}
    </div>
  );
}
