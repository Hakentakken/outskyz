"use client";

import { useEffect, useRef, useState, type SyntheticEvent } from "react";
import { resources } from "@/config/resources";

/**
 * Plays all six documentary chapters in order from Cloudflare static assets.
 * Full-length, web-optimized copies preserve the original footage and audio.
 * Poster-first rendering, reduced-motion/data-saver support, one-clip preloading,
 * and the local fallback keep the hero usable on slower connections.
 */
export function DocumentaryReel() {
  const clips = resources.documentary;
  const localFallback = resources.sky.altitudeVideo;

  const [activeClip, setActiveClip] = useState(0);
  /** True once the visitor (or an eligible auto-start) begins the reel. */
  const [running, setRunning] = useState(false);
  const [preloadFor, setPreloadFor] = useState<string | null>(null);
  /** True after every documentary clip has errored at least once. */
  const [usingFallback, setUsingFallback] = useState(false);
  /** True when even the local fallback clip failed to play. */
  const [fallbackFailed, setFallbackFailed] = useState(false);
  /**
   * True when the browser refused to autoplay the reel (headless/low-power
   * environments). Surfaces the play button so one tap can still start it —
   * the click supplies the user gesture autoplay needs.
   */
  const [playbackRefused, setPlaybackRefused] = useState(false);
  const videoRef = useRef<HTMLVideoElement | null>(null);

  /** Clips that already errored, so we know when to switch to the fallback. */
  const failedClipsRef = useRef<Set<number>>(new Set());
  /** Watchdog for a clip whose bytes never arrive from the CDN. */
  const watchdogRef = useRef<number | null>(null);

  const source = usingFallback ? localFallback : clips[activeClip];

  const clearWatchdog = () => {
    if (watchdogRef.current !== null) {
      window.clearTimeout(watchdogRef.current);
      watchdogRef.current = null;
    }
  };

  const advance = () => {
    if (usingFallback) return;
    setActiveClip((clip) => (clip + 1) % clips.length);
  };

  // Auto-start only for visitors for whom the video is worth its bytes.
  useEffect(() => {
    if (typeof window === "undefined") return;

    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const conn = (
      navigator as Navigator & {
        connection?: { saveData?: boolean; effectiveType?: string };
      }
    ).connection;
    if (conn?.saveData) return;
    if (conn?.effectiveType && /^(slow-)?2g$|^3g$/.test(conn.effectiveType))
      return;
    if (window.innerWidth < 768) return;

    // Defer out of the effect body (same pattern as LazyVideoTile) so the
    // first commit is never cascaded by a synchronous state update.
    const id = window.setTimeout(() => setRunning(true), 0);
    return () => window.clearTimeout(id);
  }, []);

  // Watchdog: a media request can stall (browsers abort media requests
  // after ~15 s of no data). If the active clip has not delivered any bytes
  // within 25 s, skip to the next one instead of holding a frozen frame.
  useEffect(() => {
    if (!running || usingFallback || fallbackFailed) return;
    clearWatchdog();
    watchdogRef.current = window.setTimeout(() => {
      watchdogRef.current = null;
      advance();
    }, 25_000);
    return clearWatchdog;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [running, activeClip, usingFallback, fallbackFailed]);

  // Clear any pending watchdog when the reel unmounts.
  useEffect(() => clearWatchdog, []);

  const handleEnded = () => {
    // Original behaviour: run the reel as one looping documentary.
    advance();
  };

  const handlePlaying = () => {
    // Playback started — the clip arrived, so the stall watchdog can retire
    // and any earlier autoplay refusal no longer applies.
    clearWatchdog();
    setPlaybackRefused(false);
  };

  const handleCanPlay = (event: SyntheticEvent<HTMLVideoElement>) => {
    const video = event.currentTarget;
    if (!video.paused) return;
    // The autoplay attribute can be refused (see `playbackRefused`). Retry
    // once; if this element is still mounted and still paused, surface the
    // play button rather than leaving a silently frozen reel.
    video.play().catch(() => {
      if (video.isConnected && video.paused) setPlaybackRefused(true);
    });
  };

  const handleError = () => {
    if (usingFallback) {
      // Even the local clip failed — keep the poster, stop the reel.
      clearWatchdog();
      setFallbackFailed(true);
      return;
    }
    failedClipsRef.current.add(activeClip);
    if (failedClipsRef.current.size >= clips.length) {
      // Every documentary clip failed to load — never cycle the
      // poster through six timeouts; switch to the local clip for motion.
      clearWatchdog();
      setUsingFallback(true);
      return;
    }
    advance();
  };

  const nextClipIndex = (activeClip + 1) % clips.length;
  // PRESENTATION: which chapter dot is lit — derived, never stored.
  const currentChapter = usingFallback ? -1 : activeClip;

  return (
    <>
      {/* Decorative backdrop: poster-first, same contract as AmbientVideo. */}
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden">
        {/* Poster always renders: the LCP surface and permanent fallback. */}
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${resources.sky.heroPoster})` }}
        />

        {running && !fallbackFailed ? (
          <video
            // PRESENTATION: crossfade between chapters. The key changes per
            // clip, so the incoming <video> mounts on top and fades in via
            // `.reel-clip-in` while the old one unmounts beneath it — the
            // playback engine itself still owns exactly one live clip.
            key={source}
            ref={videoRef}
            autoPlay
            muted
            playsInline
            // One clip at a time; the reel never mounts more than one player.
            preload="auto"
            poster={resources.sky.heroPoster}
            tabIndex={-1}
            onTimeUpdate={(event) => {
              const video = event.currentTarget;
              if (
                Number.isFinite(video.duration) &&
                video.duration > 0 &&
                video.duration - video.currentTime <= 8
              ) {
                setPreloadFor(source);
              }
            }}
            onEnded={handleEnded}
            onPlaying={handlePlaying}
            onCanPlay={handleCanPlay}
            onError={handleError}
            className="reel-clip-in absolute inset-0 h-full w-full object-cover"
          >
            <source src={source} type="video/mp4" />
          </video>
        ) : null}

        {/* PRESENTATION: scrims + grain. Static gradients keep the headline
            legible against any frame; the grain is a tiny tiled SVG at very
            low opacity — no canvas, no per-frame cost. */}
        <div className="from-void/90 via-void/45 to-void/5 absolute inset-0 bg-gradient-to-r" />
        <div className="from-void/70 absolute inset-0 bg-gradient-to-t via-transparent to-[#061b35]/20" />
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_70%_55%_at_50%_45%,transparent_55%,rgba(2,10,20,0.55)_100%)]" />
        <div className="reel-grain absolute inset-0 opacity-[0.07]" />

        {/* Preload the next clip only near the end of the current chapter, so
            the hand-off between clips has no buffering gap. Kept offscreen so
            the browser still fetches its byte ranges. */}
        {running &&
        preloadFor === source &&
        !usingFallback &&
        !fallbackFailed ? (
          <video
            key={`prefetch-${clips[nextClipIndex]}`}
            src={clips[nextClipIndex]}
            preload="auto"
            muted
            playsInline
            tabIndex={-1}
            className="pointer-events-none absolute -left-[9999px] h-px w-px opacity-0"
          />
        ) : null}
      </div>

      {/* PRESENTATION: chapter rail — "THE OUTSKYZ FILM · 01 / 06" with a
          hairline progress track. Driven by `activeClip`; seeking reuses the
          same single-<video> hand-off as natural `ended` advancement. */}
      {running && !fallbackFailed && !usingFallback && !playbackRefused ? (
        <div className="absolute bottom-24 left-6 z-20 sm:bottom-8 sm:left-8 lg:left-12">
          <p className="text-gold/90 text-[0.6rem] font-semibold tracking-[0.32em] uppercase">
            The Outskyz film
          </p>
          <p
            aria-live="polite"
            className="font-display text-ivory/85 mt-2 text-sm tracking-[0.2em]"
          >
            {String(currentChapter + 1).padStart(2, "0")}
            <span className="text-ivory/35 mx-2">/</span>
            <span className="text-ivory/50">
              {String(clips.length).padStart(2, "0")}
            </span>
          </p>
          <div
            role="tablist"
            aria-label="Documentary chapters"
            className="mt-3 flex items-center gap-0 sm:gap-2"
          >
            {clips.map((clip, index) => (
              <button
                key={clip}
                type="button"
                role="tab"
                aria-selected={index === currentChapter}
                aria-label={`Play chapter ${index + 1} of ${clips.length}`}
                onClick={() => setActiveClip(index)}
                className="group flex min-h-[44px] min-w-[44px] items-center justify-center"
              >
                <span
                  aria-hidden="true"
                  className={
                    index === currentChapter
                      ? "bg-gold h-[2px] w-8 shadow-[0_0_12px_rgba(212,175,55,0.7)]"
                      : "bg-ivory/30 group-hover:bg-gold/70 h-px w-5 transition-all duration-300 group-hover:w-7"
                  }
                />
              </button>
            ))}
          </div>
        </div>
      ) : null}

      {/* One-tap start for visitors the autoplay gate skipped (mobile,
          reduced motion, data saver) and for any environment that refused
          the autoplay attribute — the click supplies the user gesture.
          Lives OUTSIDE the aria-hidden backdrop so it stays focusable. */}
      {!running || fallbackFailed || playbackRefused ? (
        <button
          type="button"
          aria-label="Play the Outskyz documentary"
          onClick={() => {
            setFallbackFailed(false);
            setPlaybackRefused(false);
            setRunning(true);
            // If the player is already mounted (autoplay-refusal path), the
            // click's transient activation lets play() start right away.
            window.setTimeout(
              () => videoRef.current?.play().catch(() => {}),
              0,
            );
          }}
          className="group border-gold/50 bg-void/70 hover:border-gold hover:bg-gold/15 absolute bottom-24 left-6 z-20 flex items-center gap-3 rounded-full border px-4 py-3 backdrop-blur-sm transition-all duration-300 sm:bottom-8 sm:left-8 lg:left-12"
        >
          <span className="border-gold/70 text-gold group-hover:bg-gold flex h-9 w-9 items-center justify-center rounded-full border transition-colors duration-300 group-hover:text-black">
            <svg
              viewBox="0 0 24 24"
              fill="currentColor"
              className="ml-0.5 h-4 w-4"
              aria-hidden="true"
            >
              <path d="M8 5v14l11-7z" />
            </svg>
          </span>
          <span className="text-ivory/85 text-[0.65rem] font-semibold tracking-[0.28em] uppercase">
            Play documentary
          </span>
        </button>
      ) : null}
    </>
  );
}
