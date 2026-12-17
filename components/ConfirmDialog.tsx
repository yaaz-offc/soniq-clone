"use client";

import { cn } from "@/lib/cn";
import Modal from "@/components/Modal";

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel?: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onClose: () => void;
}

/** Small confirmation dialog built on Modal. */
export default function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  destructive = false,
  onConfirm,
  onClose,
}: ConfirmDialogProps) {
  return (
    <Modal open={open} onClose={onClose} title={title} description={description}>
      <div className="mt-4 flex flex-col-reverse gap-3 sm:flex-row sm:justify-end">
        <button
          type="button"
          onClick={onClose}
          className="inline-flex h-11 items-center justify-center rounded-full bg-elevated px-5 text-sm font-semibold text-white transition-colors hover:bg-white/15"
        >
          {cancelLabel}
        </button>
        <button
          type="button"
          onClick={() => {
            onConfirm();
            onClose();
          }}
          className={cn(
            "inline-flex h-11 items-center justify-center rounded-full px-5 text-sm font-bold transition-colors",
            destructive ? "bg-[#C9343A] text-white hover:bg-[#DC4046]" : "bg-primary text-black hover:bg-[#1ed760]",
          )}
        >
          {confirmLabel}
        </button>
      </div>
    </Modal>
  );
}
