"use client";

import { useEffect, useRef } from "react";

interface CloudPuff {
  x: number;
  y: number;
  radius: number;
  born: number;
  lifetime: number;
  driftX: number;
  driftY: number;
}

interface Point {
  x: number;
  y: number;
}

const PUFF_LIFETIME = 1550;
const PUFF_SPACING = 9;

export function CloudCursor() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    if (!finePointer.matches) return;

    const canvas = canvasRef.current;
    const plane = planeRef.current;
    const context = canvas?.getContext("2d");
    if (!canvas || !plane || !context) return;

    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const puffs: CloudPuff[] = [];
    let previousPoint: Point | null = null;
    let frameId = 0;
    let pixelRatio = 1;

    document.documentElement.dataset.cloudCursor = "active";

    const resizeCanvas = () => {
      pixelRatio = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.round(window.innerWidth * pixelRatio);
      canvas.height = Math.round(window.innerHeight * pixelRatio);
      context.setTransform(pixelRatio, 0, 0, pixelRatio, 0, 0);
    };

    const drawTrail = (now: number) => {
      frameId = 0;
      context.clearRect(0, 0, window.innerWidth, window.innerHeight);

      for (let index = puffs.length - 1; index >= 0; index -= 1) {
        const puff = puffs[index];
        const progress = (now - puff.born) / puff.lifetime;

        if (progress >= 1) {
          puffs.splice(index, 1);
          continue;
        }

        const fade = Math.pow(1 - progress, 1.65);
        const bloom = 0.7 + Math.min(progress * 1.5, 0.45);
        const radius = puff.radius * bloom;
        const x = puff.x + puff.driftX * progress;
        const y = puff.y + puff.driftY * progress;

        context.globalAlpha = 0.62 * fade;
        context.fillStyle = "#f5faff";
        context.shadowBlur = radius * 1.7;
        context.shadowColor = "rgba(223, 239, 255, 0.72)";
        context.beginPath();
        context.ellipse(x, y, radius * 1.18, radius * 0.82, 0, 0, Math.PI * 2);
        context.fill();
      }

      context.globalAlpha = 1;
      context.shadowBlur = 0;
      if (puffs.length) frameId = window.requestAnimationFrame(drawTrail);
    };

    const addCloudStamp = (x: number, y: number, directionX: number, directionY: number, now: number) => {
      const perpendicularX = -directionY;
      const perpendicularY = directionX;
      const behindX = x - directionX * 10;
      const behindY = y - directionY * 10;

      for (let puffIndex = 0; puffIndex < 3; puffIndex += 1) {
        const side = (Math.random() - 0.5) * 7;
        const along = (Math.random() - 0.5) * 5;
        puffs.push({
          x: behindX + perpendicularX * side - directionX * along,
          y: behindY + perpendicularY * side - directionY * along,
          radius: 2.1 + Math.random() * 2.6,
          born: now,
          lifetime: PUFF_LIFETIME * (0.82 + Math.random() * 0.36),
          driftX: -directionX * (5 + Math.random() * 8) + perpendicularX * side * 0.18,
          driftY: -directionY * (5 + Math.random() * 8) + perpendicularY * side * 0.18,
        });
      }
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      const point = { x: event.clientX, y: event.clientY };
      plane.style.left = `${point.x}px`;
      plane.style.top = `${point.y}px`;
      plane.style.opacity = "1";

      if (previousPoint) {
        const deltaX = point.x - previousPoint.x;
        const deltaY = point.y - previousPoint.y;
        const distance = Math.hypot(deltaX, deltaY);

        if (distance > 0.5) {
          const directionX = deltaX / distance;
          const directionY = deltaY / distance;
          const rotation = (Math.atan2(deltaY, deltaX) * 180) / Math.PI + 90;
          plane.style.transform = `translate3d(-50%, -50%, 0) rotate(${rotation}deg)`;

          if (!reducedMotion && distance >= PUFF_SPACING) {
            const stampCount = Math.floor(distance / PUFF_SPACING);
            const now = performance.now();
            for (let stamp = 1; stamp <= stampCount; stamp += 1) {
              const ratio = stamp / stampCount;
              addCloudStamp(
                previousPoint.x + deltaX * ratio,
                previousPoint.y + deltaY * ratio,
                directionX,
                directionY,
                now,
              );
            }
            if (!frameId) frameId = window.requestAnimationFrame(drawTrail);
          }
        }
      }

      previousPoint = point;
    };

    const hidePlane = () => {
      plane.style.opacity = "0";
      previousPoint = null;
    };

    const handlePointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) hidePlane();
    };

    resizeCanvas();
    window.addEventListener("resize", resizeCanvas, { passive: true });
    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerout", handlePointerOut, { passive: true });
    window.addEventListener("blur", hidePlane);

    return () => {
      window.removeEventListener("resize", resizeCanvas);
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerout", handlePointerOut);
      window.removeEventListener("blur", hidePlane);
      if (frameId) window.cancelAnimationFrame(frameId);
      delete document.documentElement.dataset.cloudCursor;
    };
  }, []);

  return (
    <>
      <canvas ref={canvasRef} className="cloud-cursor-trail" aria-hidden="true" />
      <div ref={planeRef} className="cloud-cursor-plane" aria-hidden="true">
        <svg viewBox="0 0 48 48" fill="none" focusable="false">
          <path
            d="M24 2.8 29.2 18l15.1 6v4.2l-15.3-2.9-1.1 11.1 6.2 4v3.2L24 40.8l-10.1 2.8v-3.2l6.2-4-1.1-11.1L3.7 28.2V24l15.1-6L24 2.8Z"
            fill="#F7FAFC"
            stroke="#D4AF37"
            strokeLinejoin="round"
            strokeWidth="1.55"
          />
          <path d="m24 9.2 1.7 8.4h-3.4L24 9.2Z" fill="#D4AF37" />
        </svg>
      </div>
    </>
  );
}
