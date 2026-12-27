"use client";

import { useEffect, useRef } from "react";

interface Point {
  x: number;
  y: number;
}

const PLANE_SIZE = 25;
const PUFF_SPACING = 9;
const MAX_STAMPS_PER_EVENT = 6;
const MAX_VISIBLE_PUFFS = 72;
const PUFF_LIFETIME = 980;
const MIN_HEADING_DISTANCE = 4;

export function AerialCursor() {
  const trailRef = useRef<HTMLDivElement>(null);
  const planeRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const finePointer = window.matchMedia("(hover: hover) and (pointer: fine)");
    const trail = trailRef.current;
    const plane = planeRef.current;
    if (!finePointer.matches || !trail || !plane) return;

    const reducedMotion = window.matchMedia(
      "(prefers-reduced-motion: reduce)",
    ).matches;
    let previousPoint: Point | null = null;
    let headingPoint: Point | null = null;
    let distanceSincePuff = 0;
    let rotation = 0;

    document.documentElement.dataset.aerialCursor = "active";

    const addPuff = (point: Point, directionX: number, directionY: number) => {
      const puff = document.createElement("span");
      const size = 12 + Math.random() * 6;
      const width = size * 1.55;
      const side = (Math.random() - 0.5) * 13;
      const perpendicularX = -directionY;
      const perpendicularY = directionX;
      const startX = point.x - directionX * 15 + perpendicularX * side;
      const startY = point.y - directionY * 15 + perpendicularY * side;
      const driftX = -directionX * (18 + Math.random() * 12) + perpendicularX * side;
      const driftY = -directionY * (18 + Math.random() * 12) + perpendicularY * side;

      puff.className = "aerial-cursor-puff";
      puff.style.width = `${width}px`;
      puff.style.height = `${size}px`;
      trail.appendChild(puff);

      while (trail.childElementCount > MAX_VISIBLE_PUFFS) {
        const oldestPuff = trail.firstElementChild;
        oldestPuff?.getAnimations().forEach((activeAnimation) => {
          activeAnimation.cancel();
        });
        oldestPuff?.remove();
      }

      const animation = puff.animate(
        [
          {
            transform: `translate3d(${startX - width / 2}px, ${startY - size / 2}px, 0) scale(0.72)`,
            opacity: 0.68,
          },
          {
            transform: `translate3d(${startX + driftX - width}px, ${startY + driftY - size}px, 0) scale(2.9)`,
            opacity: 0,
          },
        ],
        {
          duration: PUFF_LIFETIME + Math.random() * 160,
          easing: "cubic-bezier(0.16, 1, 0.3, 1)",
          fill: "forwards",
        },
      );

      animation.onfinish = () => puff.remove();
    };

    const hidePlane = () => {
      plane.style.opacity = "0";
      previousPoint = null;
      headingPoint = null;
      distanceSincePuff = 0;
    };

    const handlePointerMove = (event: PointerEvent) => {
      if (event.pointerType === "touch") return;

      const point = { x: event.clientX, y: event.clientY };
      plane.style.opacity = "1";

      if (previousPoint) {
        const deltaX = point.x - previousPoint.x;
        const deltaY = point.y - previousPoint.y;
        const distance = Math.hypot(deltaX, deltaY);

        if (distance > 0.5) {
          const directionX = deltaX / distance;
          const directionY = deltaY / distance;

          if (!headingPoint) headingPoint = previousPoint;
          const headingX = point.x - headingPoint.x;
          const headingY = point.y - headingPoint.y;
          if (Math.hypot(headingX, headingY) >= MIN_HEADING_DISTANCE) {
            const targetRotation = (Math.atan2(headingY, headingX) * 180) / Math.PI + 90;
            const angleDifference = ((targetRotation - rotation + 540) % 360) - 180;
            rotation += angleDifference * 0.38;
            headingPoint = point;
          }

          if (!reducedMotion) {
            let nextPuff = PUFF_SPACING - distanceSincePuff;
            let stamps = 0;
            while (nextPuff <= distance && stamps < MAX_STAMPS_PER_EVENT) {
              const ratio = nextPuff / distance;
              addPuff(
                {
                  x: previousPoint.x + deltaX * ratio,
                  y: previousPoint.y + deltaY * ratio,
                },
                directionX,
                directionY,
              );
              nextPuff += PUFF_SPACING;
              stamps += 1;
            }
            distanceSincePuff = (distanceSincePuff + distance) % PUFF_SPACING;
          }
        }
      }

      previousPoint = point;
      plane.style.transform = `translate3d(${point.x - PLANE_SIZE / 2}px, ${point.y - PLANE_SIZE / 2}px, 0) rotate(${rotation}deg)`;
    };

    const handlePointerOut = (event: PointerEvent) => {
      if (!event.relatedTarget) hidePlane();
    };

    window.addEventListener("pointermove", handlePointerMove, { passive: true });
    window.addEventListener("pointerout", handlePointerOut, { passive: true });
    window.addEventListener("blur", hidePlane);

    return () => {
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("pointerout", handlePointerOut);
      window.removeEventListener("blur", hidePlane);
      delete document.documentElement.dataset.aerialCursor;
      trail.replaceChildren();
    };
  }, []);

  return (
    <>
      <div ref={trailRef} className="aerial-cursor-trail" aria-hidden="true" />
      <div ref={planeRef} className="aerial-cursor-plane" aria-hidden="true">
        <svg viewBox="0 0 48 48" fill="none" focusable="false">
          <path
            d="M24 2.8 29.2 18l15.1 6v4.2l-15.3-2.9-1.1 11.1 6.2 4v3.2L24 40.8l-10.1 2.8v-3.2l6.2-4-1.1-11.1L3.7 28.2V24l15.1-6L24 2.8Z"
            fill="#EFFAFF"
            stroke="#86E6FF"
            strokeLinejoin="round"
            strokeWidth="1.3"
          />
          <path d="m24 8.2 1.7 9.4h-3.4L24 8.2Z" fill="#38BDF8" />
          <path d="M24 20.2v11" stroke="#23465F" strokeWidth="1.1" strokeLinecap="round" />
        </svg>
      </div>
    </>
  );
}
