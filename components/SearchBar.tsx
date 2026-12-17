"use client";

import { useId } from "react";
import { Search, X } from "lucide-react";
import { cn } from "@/lib/cn";
import IconButton from "@/components/IconButton";

interface SearchBarProps {
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  label?: string;
  className?: string;
}

/** Large pill search field with a clear button. Filtering is driven by the parent. */
export default function SearchBar({
  value,
  onChange,
  placeholder = "What do you want to listen to?",
  label = "Search songs, artists, albums, and playlists",
  className,
}: SearchBarProps) {
  const inputId = useId();

  return (
    <div className={cn("relative", className)}>
      <label htmlFor={inputId} className="sr-only">
        {label}
      </label>
      <Search
        aria-hidden="true"
        className="pointer-events-none absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-muted"
      />
      <input
        id={inputId}
        type="search"
        value={value}
        onChange={(event) => onChange(event.target.value)}
        placeholder={placeholder}
        autoComplete="off"
        autoCorrect="off"
        spellCheck={false}
        enterKeyHint="search"
        className="h-12 w-full rounded-full border border-white/10 bg-elevated pl-12 pr-14 text-base text-white placeholder:text-muted transition-colors hover:border-white/25 focus:border-white/60 md:h-14 md:text-lg [&::-webkit-search-cancel-button]:hidden"
      />
      {value ? (
        <IconButton
          label="Clear search"
          size="sm"
          onClick={() => onChange("")}
          className="absolute right-1 top-1/2 -translate-y-1/2"
        >
          <X className="h-5 w-5" aria-hidden="true" />
        </IconButton>
      ) : null}
    </div>
  );
}
