"use client";

import { useEffect, useRef, useState } from "react";
import { Maximize2, ZoomIn, ZoomOut } from "lucide-react";
import type { AerialService } from "@/data/aerialServices";

interface ServiceVideoPlayerProps {
  service: AerialService;
}

const MIN_ZOOM = 1;
const MAX_ZOOM = 2.4;
const ZOOM_STEP = 0.2;

export function ServiceVideoPlayer({ service }: ServiceVideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [zoom, setZoom] = useState(MIN_ZOOM);
  const [isFullscreen, setIsFullscreen] = useState(false);

  useEffect(() => {
    const updateFullscreen = () => {
      setIsFullscreen(document.fullscreenElement === videoRef.current);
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

  const toggleFullscreen = async () => {
    const video = videoRef.current;
    if (!video) return;

    try {
      if (document.fullscreenElement) {
        await document.exitFullscreen();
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
      // The native player controls remain available if fullscreen is blocked.
    }
  };

  const isPortrait = service.videoOrientation === "portrait";

  return (
    <figure className="service-video-player mx-auto w-full">
      <div
        className={`service-video-frame relative mx-auto w-full overflow-hidden border border-[#86e6ff]/20 bg-[#020815] shadow-[0_22px_70px_rgba(0,0,0,0.4)] ${isPortrait ? "max-h-[72svh] max-w-[430px]" : "max-w-[1120px]"}`}
        style={{ aspectRatio: isPortrait ? "9 / 16" : "16 / 9" }}
      >
        <video
          ref={videoRef}
          src={service.video}
          poster={service.poster}
          controls
          playsInline
          preload="metadata"
          width={service.videoWidth}
          height={service.videoHeight}
          aria-label={`${service.title} video`}
          className="absolute inset-0 h-full w-full bg-[#020815] object-contain transition-transform duration-200 ease-out"
          style={{ transform: `scale(${zoom})` }}
        >
          Your browser does not support the video element.
        </video>
      </div>

      <figcaption
        className={`mx-auto flex w-full flex-col gap-4 border border-t-0 border-[#86e6ff]/15 bg-[#071424] px-4 py-3 sm:flex-row sm:items-center sm:justify-between sm:px-5 ${isPortrait ? "max-w-[430px]" : "max-w-[1120px]"}`}
      >
        <div className="flex items-center gap-2.5">
          <span className="text-[0.62rem] font-semibold uppercase tracking-[0.2em] text-[#86e6ff]/70">
            Zoom
          </span>
          <button
            type="button"
            onClick={() => setZoom((current) => Math.max(MIN_ZOOM, current - ZOOM_STEP))}
            disabled={zoom <= MIN_ZOOM}
            aria-label="Zoom out"
            title="Zoom out"
            className="flex h-11 w-11 items-center justify-center border border-[#86e6ff]/20 text-[#d9f7ff] transition-colors hover:border-[#86e6ff]/60 hover:bg-[#86e6ff]/10 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#86e6ff]"
          >
            <ZoomOut className="h-4 w-4" aria-hidden="true" />
          </button>
          <span
            aria-live="polite"
            className="min-w-12 text-center text-xs tabular-nums text-white/75"
          >
            {Math.round(zoom * 100)}%
          </span>
          <button
            type="button"
            onClick={() => setZoom((current) => Math.min(MAX_ZOOM, current + ZOOM_STEP))}
            disabled={zoom >= MAX_ZOOM}
            aria-label="Zoom in"
            title="Zoom in"
            className="flex h-11 w-11 items-center justify-center border border-[#86e6ff]/20 text-[#d9f7ff] transition-colors hover:border-[#86e6ff]/60 hover:bg-[#86e6ff]/10 disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#86e6ff]"
          >
            <ZoomIn className="h-4 w-4" aria-hidden="true" />
          </button>
          <button
            type="button"
            onClick={() => setZoom(MIN_ZOOM)}
            disabled={zoom === MIN_ZOOM}
            className="ml-1 min-h-11 px-2 text-xs text-white/55 underline decoration-white/20 underline-offset-4 transition-colors hover:text-white disabled:cursor-not-allowed disabled:opacity-35 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#86e6ff]"
          >
            Reset
          </button>
        </div>

        <button
          type="button"
          onClick={() => void toggleFullscreen()}
          aria-label={isFullscreen ? "Exit video full screen" : "View video full screen"}
          className="inline-flex min-h-11 items-center justify-center gap-2 self-start border border-[#86e6ff]/35 px-4 text-xs font-semibold uppercase tracking-[0.15em] text-[#d9f7ff] transition-colors hover:border-[#86e6ff]/70 hover:bg-[#86e6ff]/10 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#86e6ff] sm:self-auto"
        >
          <Maximize2 className="h-3.5 w-3.5" aria-hidden="true" />
          {isFullscreen ? "Exit full screen" : "Full screen"}
        </button>
      </figcaption>
    </figure>
  );
}
