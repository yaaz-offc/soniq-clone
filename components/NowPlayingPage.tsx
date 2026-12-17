import NowPlayingContent from "@/components/NowPlayingContent";

/** Full-page Now Playing view at /now-playing. The overlay panel and sheet stay available everywhere. */
export default function NowPlayingPage() {
  return (
    <div className="mx-auto w-full max-w-6xl">
      <div className="mb-6 md:mb-8">
        <p className="text-xs font-semibold uppercase tracking-[0.2em] text-primary">Full player</p>
        <h1 className="mt-1 text-3xl font-black tracking-tight text-white md:text-4xl">Now Playing</h1>
        <p className="mt-2 max-w-xl text-sm leading-6 text-muted">
          Cover art, transport, volume, and what comes next — all in one place.
        </p>
      </div>
      <NowPlayingContent variant="page" />
    </div>
  );
}
