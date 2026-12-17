"use client";

import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

/** Last-resort error boundary. Corrupt saved state is handled earlier in the stores. */
export default function ErrorPage({ error, reset }: { error: Error & { digest?: string }; reset: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <div className="mx-auto flex max-w-xl flex-col items-center rounded-xl border border-dashed border-white/10 bg-surface/60 px-6 py-12 text-center">
      <span className="mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-elevated text-muted">
        <AlertTriangle className="h-6 w-6" aria-hidden="true" />
      </span>
      <h1 className="text-xl font-bold tracking-tight text-white">Something went off-key</h1>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted">
        This view hit an unexpected problem. Your library and player state are still saved on this device.
      </p>
      <button
        type="button"
        onClick={reset}
        className="mt-5 inline-flex h-11 items-center justify-center rounded-full bg-primary px-5 text-sm font-bold text-black transition-colors hover:bg-[#1ed760]"
      >
        Try again
      </button>
    </div>
  );
}
