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

type FitMode = "auto" | "cover" | "contain";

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
  const [fitMode, setFitMode] = useState<FitMode>("auto");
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
      }, 2600);
    }
  }, [clearIdleTimer, isPlaying]);

  useEffect(() => {
    return () => clearIdleTimer();
  }, [clearIdleTimer]);

  // Synchronize fullscreen state across standard and Safari APIs.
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
        // Ignore autoplay rejection on decorative ambient layer.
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
        // Playback may require another explicit gesture if blocked.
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

  const cycleFitMode = useCallback(() => {
    setFitMode((current) => {
      if (current === "auto") return "cover";
      if (current === "cover") return "contain";
      return "auto";
    });
    wakeControls();
  }, [wakeControls]);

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
      // Fallback silently if fullscreen is blocked.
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

  // Smart full-screen mapping:
  // - Flying LED Display (portrait): covers 100% of mobile screen; full-height centered over glowing ambient stage on laptop.
  // - Drone Show (landscape): covers 100% of laptop screen; full-width tall over glowing ambient stage on mobile.
  const objectFitClass =
    fitMode === "cover"
      ? "object-cover"
      : fitMode === "contain"
        ? "object-contain"
        : isPortrait
          ? "object-cover md:object-contain"
          : "object-contain md:object-cover";

  const fitModeLabel =
    fitMode === "cover"
      ? "Full Fill"
      : fitMode === "contain"
        ? "Original Fit"
        : isPortrait
          ? "Mobile Full"
          : "Cinema Full";

  return (
    <figure className="service-video-player relative w-full overflow-hidden">
      {/* Full-bleed edge-to-edge full-screen stage */}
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
          "service-video-frame group relative w-full overflow-hidden bg-[#020712] outline-none focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-[#7ce2ff]/70",
          // True full-screen viewport sizing
          isPortrait
            ? "h-[100svh] min-h-[620px] md:h-[94svh] md:min-h-[660px]"
            : "h-[82svh] min-h-[520px] md:h-[100svh] md:min-h-[660px]",
          isFullscreen && "h-screen max-h-none min-h-0 w-screen",
        )}
      >
        {/* Layer 1: Poster backdrop fallback */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 scale-110 bg-cover bg-center opacity-55 blur-3xl saturate-125"
          style={{ backgroundImage: `url(${service.poster})` }}
        />

        {/* Layer 2: Live synced blurred ambient video filling 100% behind letterbox/pillarbox */}
        <video
          ref={backdropVideoRef}
          src={service.video}
          poster={service.poster}
          muted
          loop
          playsInline
          preload="none"
          aria-hidden="true"
          tabIndex={-1}
          className={cn(
            "pointer-events-none absolute inset-0 h-full w-full scale-110 object-cover blur-[56px] saturate-150 transition-opacity duration-700",
            fitMode === "cover" ? "opacity-0" : "opacity-60",
          )}
        />

        {/* Layer 3: Subtle deep cinematic edge vignette */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_42%,rgba(2,7,18,0.62)_100%)]"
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
            preload="none"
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
              objectFitClass,
              isPortrait &&
                fitMode !== "cover" &&
                "md:drop-shadow-[0_0_80px_rgba(0,0,0,0.92)]",
            )}
            style={{ transform: `scale(${zoom})` }}
          >
            Your browser does not support the video element.
          </video>
        </div>

        {/* Subtle architectural top & bottom framing hairlines */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 z-10 h-px bg-gradient-to-r from-transparent via-[#7ce2ff]/35 to-transparent"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-10 h-px bg-gradient-to-r from-transparent via-[#7ce2ff]/25 to-transparent"
        />

        {/* Top overlay bar */}
        <div
          className={cn(
            "pointer-events-none absolute inset-x-0 top-0 z-20 flex items-center justify-between gap-4 bg-gradient-to-b from-[#020712]/80 via-[#020712]/35 to-transparent px-5 pb-12 pt-5 transition-opacity duration-500 sm:px-8 sm:pt-7 lg:px-12",
            controlsVisible || !isPlaying ? "opacity-100" : "opacity-0",
          )}
        >
          <div className="flex items-center gap-3">
            <span
              className={cn(
                "h-2.5 w-2.5 rounded-full transition-all",
                isPlaying
                  ? "animate-pulse bg-[#7ce2ff] shadow-[0_0_12px_#7ce2ff]"
                  : "bg-white/50",
              )}
            />
            <span className="text-[0.68rem] font-semibold uppercase tracking-[0.26em] text-white/95 sm:text-xs">
              {service.title}
            </span>
          </div>

          <div className="flex items-center gap-2.5">
            <span className="hidden rounded-full border border-white/15 bg-[#040d1d]/65 px-3.5 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.22em] text-[#7ce2ff] backdrop-blur-md sm:inline-flex">
              {fitModeLabel}
            </span>
            <span className="rounded-full border border-white/15 bg-[#040d1d]/65 px-3.5 py-1.5 text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-white/80 backdrop-blur-md">
              {isPlaying ? "Now Playing" : "Ready"}
            </span>
          </div>
        </div>

        {/* Big bold centered play button when paused */}
        {!isPlaying ? (
          <button
            type="button"
            onClick={() => {
              void togglePlay();
              wakeControls();
            }}
            aria-label={`Play ${service.title} video`}
            className="service-play-pulse absolute left-1/2 top-1/2 z-20 flex h-24 w-24 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full border border-white/40 bg-[#040e1f]/65 text-white shadow-[0_0_70px_rgba(124,226,255,0.28)] backdrop-blur-md transition-all duration-300 hover:scale-110 hover:border-[#7ce2ff] hover:bg-[#7ce2ff] hover:text-[#020813] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7ce2ff] sm:h-28 sm:w-28"
          >
            <Play className="ml-1.5 h-9 w-9 fill-current sm:h-11 sm:w-11" aria-hidden="true" />
          </button>
        ) : null}

        {/* Bottom full-width glass control dock */}
        <figcaption
          className={cn(
            "absolute inset-x-0 bottom-0 z-20 bg-gradient-to-t from-[#020712]/95 via-[#020712]/70 to-transparent px-4 pb-5 pt-16 transition-opacity duration-500 sm:px-8 sm:pb-7 lg:px-12",
            controlsVisible || !isPlaying ? "opacity-100" : "opacity-0",
          )}
        >
          <div className="mx-auto flex w-full max-w-[1600px] flex-col gap-3.5 rounded-2xl border border-white/15 bg-[#051123]/75 px-4 py-3.5 shadow-[0_16px_50px_rgba(0,0,0,0.55)] backdrop-blur-xl sm:px-6 sm:py-4">
            {/* Timeline scrubber */}
            <div className="flex items-center gap-3.5">
              <span className="min-w-10 text-xs font-medium tabular-nums text-white/85">
                {formatTime(currentTime)}
              </span>
              <div className="relative flex flex-1 items-center">
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-white/15">
                  <div
                    className="h-full rounded-full bg-gradient-to-r from-[#7ce2ff] via-[#b8f0ff] to-[#e8c97a]"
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
                  className="absolute inset-0 h-6 w-full -translate-y-[2px] cursor-pointer opacity-0"
                />
              </div>
              <span className="min-w-10 text-right text-xs font-medium tabular-nums text-white/60">
                {formatTime(duration)}
              </span>
            </div>

            {/* Control row */}
            <div className="flex flex-wrap items-center justify-between gap-2.5">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => {
                    void togglePlay();
                    wakeControls();
                  }}
                  aria-label={isPlaying ? "Pause video" : "Play video"}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/25 bg-white text-[#020813] transition-colors hover:border-[#7ce2ff] hover:bg-[#7ce2ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7ce2ff]"
                >
                  {isPlaying ? (
                    <Pause className="h-4.5 w-4.5" aria-hidden="true" />
                  ) : (
                    <Play className="ml-0.5 h-4.5 w-4.5 fill-current" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => {
                    toggleMute();
                    wakeControls();
                  }}
                  aria-label={isMuted ? "Unmute video" : "Mute video"}
                  className="flex h-11 w-11 items-center justify-center rounded-xl border border-white/15 bg-white/5 text-white/90 transition-colors hover:border-[#7ce2ff]/60 hover:text-[#7ce2ff] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7ce2ff]"
                >
                  {isMuted ? (
                    <VolumeX className="h-4.5 w-4.5" aria-hidden="true" />
                  ) : (
                    <Volume2 className="h-4.5 w-4.5" aria-hidden="true" />
                  )}
                </button>

                <button
                  type="button"
                  onClick={cycleFitMode}
                  aria-label={`Change screen framing mode. Current: ${fitModeLabel}`}
                  title="Cycle framing: Smart Full / Full Fill / Original Fit"
                  className={cn(
                    "inline-flex h-11 items-center gap-2 rounded-xl border px-3.5 text-[0.66rem] font-semibold uppercase tracking-[0.18em] transition-colors focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7ce2ff]",
                    fitMode === "cover"
                      ? "border-[#7ce2ff] bg-[#7ce2ff] text-[#020813]"
                      : "border-white/15 bg-white/5 text-white/90 hover:border-[#7ce2ff]/60 hover:text-[#7ce2ff]",
                  )}
                >
                  {fitMode === "cover" ? (
                    <Scan className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Maximize className="h-4 w-4" aria-hidden="true" />
                  )}
                  <span className="hidden sm:inline">{fitModeLabel}</span>
                </button>
              </div>

              <div className="flex items-center gap-2">
                <div className="hidden items-center gap-1 rounded-xl border border-white/10 bg-black/30 p-1 sm:flex">
                  <button
                    type="button"
                    onClick={() =>
                      setZoom((current) =>
                        Math.max(MIN_ZOOM, Number((current - ZOOM_STEP).toFixed(1))),
                      )
                    }
                    disabled={zoom <= MIN_ZOOM}
                    aria-label="Zoom out"
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-[#7ce2ff] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ZoomOut className="h-4 w-4" aria-hidden="true" />
                  </button>
                  <span
                    aria-live="polite"
                    className="min-w-12 text-center text-xs font-medium tabular-nums text-white/85"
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
                    className="flex h-9 w-9 items-center justify-center rounded-lg text-white/80 transition-colors hover:bg-white/10 hover:text-[#7ce2ff] disabled:cursor-not-allowed disabled:opacity-30"
                  >
                    <ZoomIn className="h-4 w-4" aria-hidden="true" />
                  </button>
                  {zoom > MIN_ZOOM ? (
                    <button
                      type="button"
                      onClick={() => setZoom(MIN_ZOOM)}
                      aria-label="Reset zoom"
                      className="flex h-9 w-9 items-center justify-center rounded-lg text-white/75 transition-colors hover:bg-white/10 hover:text-white"
                    >
                      <RotateCcw className="h-4 w-4" aria-hidden="true" />
                    </button>
                  ) : null}
                </div>

                <button
                  type="button"
                  onClick={() => void toggleFullscreen()}
                  aria-label={
                    isFullscreen ? "Exit video full screen" : "View video full screen"
                  }
                  className="inline-flex h-11 items-center gap-2 rounded-xl border border-[#7ce2ff]/40 bg-[#7ce2ff]/10 px-4 text-[0.68rem] font-semibold uppercase tracking-[0.18em] text-[#e5f9ff] transition-colors hover:border-[#7ce2ff] hover:bg-[#7ce2ff] hover:text-[#020813] focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#7ce2ff]"
                >
                  {isFullscreen ? (
                    <Minimize2 className="h-4 w-4" aria-hidden="true" />
                  ) : (
                    <Maximize2 className="h-4 w-4" aria-hidden="true" />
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
