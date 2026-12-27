"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import {
  Maximize,
  Maximize2,
  Minimize2,
  Pause,
  Play,
  RotateCcw,
  Scan,
  Volume2,
  VolumeX,
  ZoomIn,
  ZoomOut,
} from "lucide-react";
import type { AerialService } from "@/data/aerialServices";
import { cn } from "@/utils/cn";

interface ServiceVideoPlayerProps {
  service: AerialService;
}

type FitMode = "ambient" | "cover";

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.4;
const ZOOM_STEP = 0.2;

function formatTime(seconds: number): string {
  if (!Number.isFinite(seconds) || seconds < 0) return "0:00";
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

export function ServiceVideoPlayer({ service }: ServiceVideoPlayerProps) {
  const stageRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const backdropVideoRef = useRef<HTMLVideoElement>(null);
  const idleTimerRef = useRef<number | null>(null);

  const [isPlaying, setIsPlaying] = useState(false);
  const [isMuted, setIsMuted] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [fitMode, setFitMode] = useState<FitMode>("ambient");
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [controlsVisible, setControlsVisible] = useState(true);

  const isPortrait = service.videoOrientation === "portrait";

  const clearIdleTimer = useCallback(() => {
    if (idleTimerRef.current !== null) {
      window.clearTimeout(idleTimerRef.current);
      idleTimerRef.current = null;
    }
  }, []);

  const wakeControls = useCallback(() => {
    setControlsVisible(true);
    clearIdleTimer();
    if (isPlaying) {
      idleTimerRef.current = window.setTimeout(() => {
        setControlsVisible(false);
      }, 2800);
    }
  }, [clearIdleTimer, isPlaying]);

  useEffect(() => {
    return () => clearIdleTimer();
  }, [clearIdleTimer]);

  // Keep fullscreen state synchronized across standard + Safari APIs.
  useEffect(() => {
    const updateFullscreen = () => {
      const activeEl = document.fullscreenElement;
      setIsFullscreen(
        activeEl === stageRef.current || activeEl === videoRef.current,
      );
    };
    const enterWebkitFullscreen = () => setIsFullscreen(true);
    const leaveWebkitFullscreen = () => setIsFullscreen(false);

    const video = videoRef.current;
    video?.addEventListener("webkitbeginfullscreen", enterWebkitFullscreen);
    video?.addEventListener("webkitendfullscreen", leaveWebkitFullscreen);
    document.addEventListener("fullscreenchange", updateFullscreen);

    return () => {
      video?.removeEventListener("webkitbeginfullscreen", enterWebkitFullscreen);
      video?.removeEventListener("webkitendfullscreen", leaveWebkitFullscreen);
      document.removeEventListener("fullscreenchange", updateFullscreen);
    };
  }, []);

  // Keep muted ambient backdrop video tightly synced to the main video.
  const syncBackdrop = useCallback((action: "play" | "pause" | "seek") => {
    const main = videoRef.current;
    const bg = backdropVideoRef.current;
    if (!main || !bg) return;

    if (action === "seek") {
      if (Math.abs(bg.currentTime - main.currentTime) > 0.15) {
        bg.currentTime = main.currentTime;
      }
      return;
    }

    if (action === "play") {
      if (Math.abs(bg.currentTime - main.currentTime) > 0.2) {
        bg.currentTime = main.currentTime;
      }
      bg.playbackRate = main.playbackRate;
      void bg.play().catch(() => {
        // Ignore autoplay rejection on decorative backdrop.
      });
      return;
    }

    bg.pause();
  }, []);

  const togglePlay = useCallback(async () => {
    const video = videoRef.current;
    if (!video) return;

    if (video.paused || video.ended) {
      try {
        await video.play();
      } catch {
        // Playback might be blocked by browser policy until user retries.
      }
    } else {
      video.pause();
    }
  }, []);

  const toggleMute = useCallback(() => {
    const video = videoRef.current;
    if (!video) return;
    video.muted = !video.muted;
    setIsMuted(video.muted);
  }, []);

  const handleSeek = useCallback(
    (event: React.ChangeEvent<HTMLInputElement>) => {
      const video = videoRef.current;
      if (!video) return;
      const nextTime = Number(event.target.value);
      video.currentTime = nextTime;
      setCurrentTime(nextTime);
      syncBackdrop("seek");
      wakeControls();
    },
    [syncBackdrop, wakeControls],
  );

  const toggleFullscreen = useCallback(async () => {
    const stage = stageRef.current;
    const video = videoRef.current;
    if (!stage || !video) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
        return;
      }

      if (stage.requestFullscreen) {
        await stage.requestFullscreen();
        return;
      }

      if (video.requestFullscreen) {
        await video.requestFullscreen();
        return;
      }

      const safariVideo = video as HTMLVideoElement & {
        webkitEnterFullscreen?: () => void;
      };
      safariVideo.webkitEnterFullscreen?.();
    } catch {
      // Fallback gracefully if fullscreen is blocked.
    }
  }, []);

  const handleKeyDown = useCallback(
    (event: React.KeyboardEvent<HTMLDivElement>) => {
      if (
        event.target instanceof HTMLInputElement ||
        event.target instanceof HTMLButtonElement
      ) {
        return;
      }
      if (event.key === " " || event.key === "k") {
        event.preventDefault();
        void togglePlay();
        wakeControls();
      } else if (event.key === "m") {
        event.preventDefault();
        toggleMute();
        wakeControls();
      } else if (event.key === "f") {
        event.preventDefault();
        void toggleFullscreen();
      }
    },
    [toggleFullscreen, toggleMute, togglePlay, wakeControls],
  );

  const progressPct = duration > 0 ? Math.min(100, (currentTime / duration) * 100) : 0;

  return (
    <figure className="service-video-player relative mx-auto w-full max-w-[1680px] sm:px-6 lg:px-8 xl:px-10">
      {/* Ambient outer halo glow */}
      <div
        aria-hidden="true"
        className={cn(
          "pointer-events-none absolute -inset-x-6 -inset-y-8 -z-10 rounded-[3rem] opacity-60 blur-3xl transition-opacity duration-700",
          isPlaying ? "opacity-90" : "opacity-55",
        )}
        style={{
          background:
            "radial-gradient(ellipse 62% 52% at 50% 48%, rgba(86, 211, 255, 0.22), rgba(114, 92, 245, 0.14) 45%, transparent 78%)",
        }}
      />

      {/* Adaptive Cinema Stage:
          - Mobile: tall, full-bleed mobile-proportioned frame
          - Laptop/Desktop: wide, cinematic 16:10 / 16:9 laptop-proportioned frame */}
      <div
        ref={stageRef}
        tabIndex={0}
        onKeyDown={handleKeyDown}
        onPointerMove={wakeControls}
        onPointerLeave={() => {
          if (isPlaying) {
            clearIdleTimer();
            idleTimerRef.current = window.setTimeout(() => {
              setControlsVisible(false);
            }, 900);
          }
        }}
        className={cn(
          "service-video-frame group relative w-full overflow-hidden border-y border-[#8be9ff]/25 bg-[#020815] shadow-[0_32px_100px_rgba(0,0,0,0.68)] outline-none focus-visible:ring-2 focus-visible:ring-[#8be9ff]/70 sm:rounded-2xl sm:border",
          // Adaptive viewport geometry
          isPortrait
            ? "aspect-[9/16] min-h-[66svh] max-h-[84svh] sm:aspect-[16/10] sm:min-h-[480px] lg:aspect-[16/9] lg:max-h-[82svh]"
            : "aspect-[4/5] min-h-[58svh] max-h-[80svh] sm:aspect-[16/10] sm:min-h-[460px] lg:aspect-[16/9] lg:max-h-[82svh]",
          isFullscreen && "h-screen max-h-none w-screen rounded-none border-0",
        )}
      >
        {/* Layer 1: Poster fallback behind ambient video */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 scale-110 bg-cover bg-center opacity-50 blur-3xl saturate-125"
          style={{ backgroundImage: `url(${service.poster})` }}
        />

        {/* Layer 2: Live synced blurred ambient backdrop filling the entire wide/tall stage */}
        <video
          ref={backdropVideoRef}
          src={service.video}
          poster={service.poster}
          muted
          loop
          playsInline
          preload="metadata"
          aria-hidden="true"
          tabIndex={-1}
          className={cn(
            "pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-[52px] saturate-150 transition-opacity duration-700",
            fitMode === "cover" ? "opacity-0" : "opacity-55",
          )}
        />

        {/* Layer 3: Subtle night-sky depth vignette so the center video pops crisply */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_38%,rgba(2,8,21,0.58)_100%)]"
        />

        {/* Layer 4: Primary foreground video */}
        <div
          className="absolute inset-0 flex items-center justify-center overflow-hidden"
          onClick={() => {
            void togglePlay();
            wakeControls();
          }}
        >
          <video
            ref={videoRef}
            src={service.video}
            poster={service.poster}
            playsInline
            loop
            preload="metadata"
            width={service.videoWidth}
            height={service.videoHeight}
            aria-label={`${service.title} video`}
            onPlay={() => {
              setIsPlaying(true);
              syncBackdrop("play");
              wakeControls();
            }}
            onPause={() => {
              setIsPlaying(false);
              syncBackdrop("pause");
              setControlsVisible(true);
              clearIdleTimer();
            }}
            onLoadedMetadata={(e) => {
              setDuration(e.currentTarget.duration || 0);
            }}
            onTimeUpdate={(e) => {
              const t = e.currentTarget.currentTime;
              setCurrentTime(t);
              const bg = backdropVideoRef.current;
              if (bg && Math.abs(bg.currentTime - t) > 0.3) {
                bg.currentTime = t;
              }
            }}
            onSeeked={() => syncBackdrop("seek")}
            onVolumeChange={(e) => setIsMuted(e.currentTarget.muted)}
            className={cn(
              "h-full w-full cursor-pointer transition-transform duration-300 ease-out",
              fitMode === "cover" ? "object-cover" : "object-contain",
              fitMode === "ambient" &&
                isPortrait &&
                "sm:drop-shadow-[0_0_55px_rgba(0,0,0,0.9)]",
            )}
            style={{ transform: `scale(${zoom})` }}
          >
            Your browser does not support the video element.
          </video>
        </div>

        {/* Precision corner viewfinder accents */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-4 z-10 sm:inset-6">
          <span className="absolute left-0 top-0 h-5 w-5 border-l-2 border-t-2 border-[#8be9ff]/60" />
          <span className="absolute right-0 top-0 h-5 w-5 border-r-2 border-t-2 border-[#8be9ff]/60" />
          <span className="absolute bottom-20 left-0 h-5 w-5 border-b-2 border-l-2 border-[#8be9ff]/40 sm:bottom-24" />
          <span className="absolute bottom-20 right-0 h-5 w-5 border-b-2 border-r-2 border-[#8be9ff]/40 sm:bottom-24" />
        </div>

        {/* Top status strip */}
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-3 bg-gradient-to-b from-[#020815]/80 via-[#020815]/30 to-transparent px-5 pb-10 pt-5 transition-opacity duration-500 sm:px-8 sm:pt-7",
            controlsVisible || !isPlaying ? "opacity-100" : "opacity-0",
          )}
        >
          <div className="flex items-center gap-2.5 rounded-full border border-white/15 bg-[#040d1d]/65 px-3.5 py-1.5 backdrop-blur-md">
            <span
              className={cn(
                "h-2 w-2 rounded-full",
                isPlaying
                  ? "animate-pulse bg-[#8be9ff] shadow-[0_0_10px_#8be9ff]"
                  : "bg-white/45",
              )}
            />
            <span className="text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-white/90 sm:text-[0.68rem]">
              {service.title}
            </span>
          </div>

          <div className="flex items-center gap-2">
            <span className="hidden rounded-full border border-[#8be9ff]/25 bg-[#040d1d]/65 px-3 py-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.2em] text-[#8be9ff] backdrop-blur-md sm:inline-flex">
              {fitMode === "cover"
                ? "Fill Stage"
                : isPortrait
                  ? "Ambient Wide · 9:16"
                  : "Cinema Wide · 16:9"}
            </span>
            <span className="rounded-full border border-white/15 bg-[#040d1d]/65 px-3 py-1.5 text-[0.6rem] font-semibold uppercase tracking-[0.18em] text-white/75 backdrop-blur-md">
              {isPlaying ? "Playing" : "Paused"}
            </span>
          </div>
        </div>

        {/* Center glowing play trigger when paused */}
        {!isPlaying ? (
          <button
            type="button"
            onClick={() => {
              void togglePlay();
              wakeControls();
            }}
            aria-label={`Play ${service.title} video`}
            className="service-play-pulse absolute left-1/2 top-1/2 z-20 flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-[#8be9ff]/60 bg-[#041022]/65 text-white shadow-[0_0_48px_rgba(139,233,255,0.35)] backdrop-blur-md transition-all duration-300 hover:scale-110 hover:border-[#8be9ff] hover:bg-[#8be9ff] hover:text-[#03101b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#8be9ff] sm:h-24 sm:w-24"
          >
            <Play className="ml-1 h-8 w-8 fill-current sm:h-9 sm:w-9" aria-hidden="true" />
          </button>
        ) : null}

        {/* Bottom floating glass control dock */}
        <figcaption
          className={cn(
            "absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#020815]/95 via-[#020815]/65 to-transparent px-4 pb-4 pt-12 transition-opacity duration-500 sm:px-7 sm:pb-6",
            controlsVisible || !isPlaying ? "opacity-100" : "opacity-0",
          )}
        >
          <div className="mx-auto flex flex-col gap-3 rounded-xl border border-white/15 bg-[#061428]/70 px-3.5 py-3 shadow-[0_12px_40px_rgba(0,0,0,0.45)] backdrop-blur-xl sm:px-5 sm:py-3.5">
            {/* Scrubber bar */}
            <div className="flex items-center gap-3">
              <span className="min-w-10 text-[0.68rem] font-medium tabular-nums text-white/80">
                {formatTime(currentTime)}
              </span>
              <div className="relative flex flex-1 items-center">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#56d3ff] to-[#a78bfa] shadow-[0_0_12px_rgba(86,211,255,0.65)]"
                    style={{ width: `${progressPct}%` }}
                  />
                </div>
                <input
                  type="range"
                  min={0}
                  max={duration || 1}
                  step={0.1}
                  value={Math.min(currentTime, duration || 1)}
                  onChange={handleSeek}
                  aria-label="Seek video timeline"
                  className="service-scrubber absolute inset-0 h-5 w-full -translate-y-[1px] cursor-pointer opacity-0"
                />
              </div>
              <span className="min-w-10 text-right text-[0.68rem] font-medium tabular-nums text-white/60">
                {formatTime(duration)}
              </span>
            </div>

            {/* Action buttons row */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              {/* Left: playback & audio */}
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    void togglePlay();
                    wakeControls();
                  }}
                  aria-label={isPlaying ? "Pause video" : "Play video"}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-[#8be9ff]/35 bg-[#8be9ff]/10 text-[#effaff] transition-colors hover:border-[#8be9ff] hover:bg-[#8be9ff] hover:text-[#03101b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8be9ff]"
                >
                  {isPlaying ? (
                    <Pause className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Play className="ml-0.5 h-4 w-4 fill-current" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    toggleMute();
                    wakeControls();
                  }}
                  aria-label={isMuted ? "Unmute video" : "Mute video"}
                  className="flex h-10 w-10 items-center justify-center rounded-lg border border-white/15 bg-white/5 text-white/85 transition-colors hover:border-[#8be9ff]/60 hover:text-[#8be9ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8be9ff]"
                >
                  {isMuted ? (
                    <VolumeX className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4 w-4" aria-hidden="true" />
                  )}
                </button>

                {/* Fit / Fill adaptive toggle */}
                <button
                  type="button"
                  onClick={() => {
                    setFitMode((current) =>
                      current === "ambient" ? "cover" : "ambient",
                    );
                    wakeControls();
                  }}
                  aria-label={
                    fitMode === "ambient"
                      ? "Switch to fill screen mode"
                      : "Switch to full frame mode"
                  }
                  title={
                    fitMode === "ambient"
                      ? "Fill entire frame"
                      : "Show full uncropped video"
                  }
                  className={cn(
                    "inline-flex h-10 items-center gap-2 rounded-lg border px-3 text-[0.66rem] font-semibold uppercase tracking-[0.16em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8be9ff]",
                    fitMode === "cover"
                      ? "border-[#8be9ff] bg-[#8be9ff] text-[#03101b]"
                      : "border-white/15 bg-white/5 text-white/85 hover:border-[#8be9ff]/60 hover:text-[#8be9ff]",
                  )}
                >
                  {fitMode === "cover" ? (
                    <Scan className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Maximize className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">
                    {fitMode === "cover" ? "Full Fit" : "Fill Screen"}
                  </span>
                </button>
              </div>

              {/* Right: zoom & fullscreen */}
              <div className="flex items-center gap-1.5 sm:gap-2">
                <div className="hidden items-center gap-1 rounded-lg border border-white/10 bg-black/25 p-1 sm:flex">
                  <button
                    type="button"
                    onClick={() =>
                      setZoom((current) =>
                        Math.max(MIN_ZOOM, Number((current - ZOOM_STEP).toFixed(1))),
                      )
                    }
                    disabled={zoom <= MIN_ZOOM}
                    aria-label="Zoom out"
                    title="Zoom out"
                    className="flex h-8 w-8 items-center justify-center rounded-md text-white/80 transition-colors hover:bg-white/10 hover:text-[#8be9ff] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ZoomOut className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  <span
                    aria-live="polite"
                    className="min-w-11 text-center text-[0.68rem] font-medium tabular-nums text-white/80"
                  >
                    {Math.round(zoom * 100)}%
                  </span>
                  <button
                    type="button"
                    onClick={() =>
                      setZoom((current) =>
                        Math.min(MAX_ZOOM, Number((current + ZOOM_STEP).toFixed(1))),
                      )
                    }
                    disabled={zoom >= MAX_ZOOM}
                    aria-label="Zoom in"
                    title="Zoom in"
                    className="flex h-8 w-8 items-center justify-center rounded-md text-white/80 transition-colors hover:bg-white/10 hover:text-[#8be9ff] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ZoomIn className="h-3.5 w-3.5" aria-hidden="true" />
                  </button>
                  {zoom > MIN_ZOOM ? (
                    <button
                      type="button"
                      onClick={() => setZoom(MIN_ZOOM)}
                      aria-label="Reset zoom"
                      title="Reset zoom"
                      className="flex h-8 w-8 items-center justify-center rounded-md text-white/70 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      <RotateCcw className="h-3.5 w-3.5" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => void toggleFullscreen()}
                  aria-label={
                    isFullscreen ? "Exit video full screen" : "View video full screen"
                  }
                  className="inline-flex h-10 items-center gap-2 rounded-lg border border-[#8be9ff]/35 bg-[#8be9ff]/10 px-3 text-[0.66rem] font-semibold uppercase tracking-[0.16em] text-[#dff8ff] transition-colors hover:border-[#8be9ff] hover:bg-[#8be9ff] hover:text-[#03101b] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#8be9ff]"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  <span className="hidden md:inline">
                    {isFullscreen ? "Exit" : "Fullscreen"}
                  </span>
                </button>
              </div>
            </div>
          </div>
        </figcaption>
      </div>
    </figure>
  );
}
