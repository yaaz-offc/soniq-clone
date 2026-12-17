"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";
import { cn } from "@/lib/cn";

export interface ChipProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children"> {
  active?: boolean;
  children: ReactNode;
}

/** Pill-shaped toggle chip used for search filters. */
export default function Chip({ active = false, children, className, type = "button", ...rest }: ChipProps) {
  return (
    <button
      type={type}
      aria-pressed={active}
      className={cn(
        "inline-flex h-11 shrink-0 items-center justify-center rounded-full px-4 text-sm font-semibold transition-colors duration-150 md:h-9",
        active ? "bg-white text-black hover:bg-white/90" : "bg-elevated text-white hover:bg-white/15",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
}
