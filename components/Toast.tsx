"use client";

import { AlertTriangle, CheckCircle2, Info, X } from "lucide-react";
import { cn } from "@/lib/cn";
import type { ToastItem, ToastTone } from "@/lib/types";
import { useUiStore } from "@/store/uiStore";
import IconButton from "@/components/IconButton";

const toneConfig: Record<ToastTone, { icon: typeof Info; className: string }> = {
  info: { icon: Info, className: "text-white" },
  success: { icon: CheckCircle2, className: "text-primary" },
  error: { icon: AlertTriangle, className: "text-[#FFB86B]" },
};

interface ToastProps {
  toast: ToastItem;
  onDismiss: (id: string) => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  const { icon: Icon, className } = toneConfig[toast.tone];
  return (
    <div
      role={toast.tone === "error" ? "alert" : "status"}
      className="animate-toast-in pointer-events-auto flex w-full max-w-sm items-center gap-3 rounded-xl border border-white/10 bg-elevated px-4 py-2.5 text-sm leading-5 text-white shadow-2xl shadow-black/50"
    >
      <Icon className={cn("h-5 w-5 shrink-0", className)} aria-hidden="true" />
      <p className="min-w-0 flex-1 break-words">{toast.message}</p>
      <IconButton
        label="Dismiss notification"
        size="sm"
        onClick={() => onDismiss(toast.id)}
        className="-mr-2 h-11 w-11 md:h-8 md:w-8"
      >
        <X className="h-4 w-4" aria-hidden="true" />
      </IconButton>
    </div>
  );
}

/** Fixed notification viewport. Sits above the mobile mini player and above the desktop player bar. */
export default function ToastViewport() {
  const toasts = useUiStore((state) => state.toasts);
  const dismissToast = useUiStore((state) => state.dismissToast);

  return (
    <div
      aria-label="Notifications"
      className="pointer-events-none fixed inset-x-4 bottom-[calc(148px+env(safe-area-inset-bottom))] z-[90] flex flex-col items-center gap-2 md:inset-x-auto md:bottom-28 md:right-6 md:items-end"
    >
      {toasts.map((toast) => (
        <Toast key={toast.id} toast={toast} onDismiss={dismissToast} />
      ))}
    </div>
  );
}
