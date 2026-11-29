"use client";

import type { ImageLoaderProps } from "next/image";
import imageManifest from "@/generated/image-manifest.json";

const localImages: Record<string, string> = imageManifest;

export default function imageLoader({ src, width, quality }: ImageLoaderProps) {
  const hash = localImages[src];
  if (hash) return `/_optimized/${hash}-${width}.webp`;

  if (src.startsWith("https://images.unsplash.com/")) {
    const url = new URL(src);
    url.searchParams.set("w", String(width));
    url.searchParams.set("q", String(quality ?? 75));
    url.searchParams.set("auto", "format");
    return url.toString();
  }

  // Admin-supplied URLs and SVGs remain usable without a paid image service.
  return src;
}
