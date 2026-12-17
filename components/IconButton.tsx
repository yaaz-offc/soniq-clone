"use client";

import { forwardRef, type ButtonHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";

type IconButtonSize = "sm" | "md" | "lg";

export interface IconButtonProps extends Omit<ButtonHTMLAttributes<HTMLButtonElement>, "aria-label" | "children"> {
  /** Required accessible name. Also used as the hover tooltip. */
  label: string;
  children: ReactNode;
  size?: IconButtonSize;
  tone?: "muted" | "white";
  active?: boolean;
}

const sizeClasses: Record<IconButtonSize, string> = {
  sm: "h-11 w-11 md:h-9 md:w-9",
  md: "h-11 w-11",
  lg: "h-12 w-12",
};

/** Circular icon-only button. Always renders an aria-label and a minimum 44px touch target on mobile. */
const IconButton = forwardRef<HTMLButtonElement, IconButtonProps>(function IconButton(
  { label, children, size = "md", tone = "muted", active = false, className, type = "button", title, ...rest },
  ref,
) {
  return (
    <button
      ref={ref}
      type={type}
      aria-label={label}
      title={title ?? label}
      className={cn(
        "inline-flex shrink-0 items-center justify-center rounded-full transition duration-150 hover:bg-white/10 disabled:cursor-not-allowed disabled:opacity-40 disabled:hover:bg-transparent",
        sizeClasses[size],
        active ? "text-primary hover:text-primary" : tone === "white" ? "text-white" : "text-muted hover:text-white",
        className,
      )}
      {...rest}
    >
      {children}
    </button>
  );
});

export default IconButton;
