"use client";

import { useEffect, type ReactNode } from "react";
import { useKeyboardShortcuts } from "@/hooks/useKeyboardShortcuts";
import { useUiStore } from "@/store/uiStore";
import AudioController from "@/components/AudioController";
import CreatePlaylistModal from "@/components/CreatePlaylistModal";
import MobileNav from "@/components/MobileNav";
import NowPlaying from "@/components/NowPlaying";
import PlayerBar from "@/components/PlayerBar";
import Sidebar from "@/components/Sidebar";
import ToastViewport from "@/components/Toast";
import TopBar from "@/components/TopBar";

/**
 * Application frame:
 * - Desktop grid: 240px sidebar | main area, with a full-width 96px player row underneath.
 * - Mobile: normal page scroll, fixed mini player above a 64px bottom navigation.
 * Also mounts the one audio controller, global shortcuts, modals, toasts, and Now Playing.
 */
export default function AppShell({ children }: { children: ReactNode }) {
  useKeyboardShortcuts();
  const finishBoot = useUiStore((state) => state.finishBoot);

  useEffect(() => {
    // First-load skeleton stays up for about 500ms, then content fades in.
    const timer = window.setTimeout(finishBoot, 500);
    return () => window.clearTimeout(timer);
  }, [finishBoot]);

  return (
    <div className="min-h-dvh bg-bg text-white md:grid md:h-dvh md:grid-cols-[240px_minmax(0,1fr)] md:grid-rows-[minmax(0,1fr)_96px] md:overflow-hidden">
      <a
        href="#main-content"
        className="sr-only rounded-lg bg-white px-4 py-3 font-semibold text-black focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-[120]"
      >
        Skip to main content
      </a>

      <Sidebar />

      <div className="flex min-h-dvh min-w-0 flex-col md:col-start-2 md:row-start-1 md:h-auto md:min-h-0 md:overflow-hidden">
        <TopBar />
        <main
          id="main-content"
          tabIndex={-1}
          className="flex-1 pb-[calc(164px+env(safe-area-inset-bottom))] outline-none md:min-h-0 md:overflow-y-auto md:pb-0"
        >
          <div className="mx-auto w-full max-w-[1280px] px-4 pb-8 pt-3 md:px-8 md:pb-10 md:pt-5">{children}</div>
          <footer className="mx-auto w-full max-w-[1280px] px-4 md:px-8">
            <div className="flex flex-col gap-1 border-t border-white/[0.07] py-5 text-xs leading-5 text-muted sm:flex-row sm:items-center sm:justify-between">
              <p>
                <span className="font-semibold text-white/85">Clone Hackathon build</span> · Soniq v1.0
              </p>
              <p>Original demo catalog and generated audio. No accounts, uploads, or real streaming.</p>
            </div>
          </footer>
        </main>
      </div>

      <PlayerBar />
      <MobileNav />

      <NowPlaying />
      <ToastViewport />
      <CreatePlaylistModal />
      <AudioController />
    </div>
  );
}
