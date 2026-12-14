"use client";

import { useRef, useState, type ReactNode } from "react";

type Side = "left" | "right";

/**
 * A list card that can be swiped with a finger: right to like, left to dislike.
 * A coloured strip behind the card shows which way it will go. Mouse and pen are
 * left alone, so on a computer the 👍 and 👎 buttons are the way to rate.
 */
export function SwipeToRate({
  enabled,
  label,
  onLike,
  onDislike,
  children,
}: {
  enabled: boolean;
  /** The dish name, for the hint read out by screen readers. */
  label: string;
  onLike: () => void;
  onDislike: () => void;
  children: ReactNode;
}) {
  const card = useRef<HTMLDivElement>(null);
  const start = useRef<{ x: number; y: number; axis: "x" | "y" | null } | null>(null);
  const justSwiped = useRef(false);
  const [dx, setDx] = useState(0);
  const [dragging, setDragging] = useState(false);
  const [leaving, setLeaving] = useState<Side | null>(null);

  const reset = () => {
    start.current = null;
    setDragging(false);
  };

  const onPointerDown = (e: React.PointerEvent) => {
    if (!enabled || e.pointerType !== "touch" || leaving) return;
    start.current = { x: e.clientX, y: e.clientY, axis: null };
  };

  const onPointerMove = (e: React.PointerEvent) => {
    const s = start.current;
    if (!s) return;
    const moveX = e.clientX - s.x;
    const moveY = e.clientY - s.y;
    if (s.axis === null) {
      // Decide once whether this is a sideways swipe or a scroll up or down.
      if (Math.abs(moveX) > 10 && Math.abs(moveX) > Math.abs(moveY)) {
        s.axis = "x";
        setDragging(true);
        card.current?.setPointerCapture(e.pointerId);
      } else if (Math.abs(moveY) > 10) {
        start.current = null;
        return;
      }
    }
    if (s.axis === "x") setDx(moveX);
  };

  const onPointerUp = () => {
    if (start.current?.axis !== "x") return reset();
    reset();
    justSwiped.current = true;
    setTimeout(() => (justSwiped.current = false), 50);
    const width = card.current?.offsetWidth ?? 300;
    if (Math.abs(dx) < Math.min(120, width * 0.3)) return setDx(0);
    const side: Side = dx > 0 ? "right" : "left";
    setLeaving(side);
    setDx(side === "right" ? width * 1.2 : -width * 1.2);
    setTimeout(() => {
      if (side === "right") onLike();
      else onDislike();
      // If the card stays on the list (the rating was undone), bring it back.
      setLeaving(null);
      setDx(0);
    }, 200);
  };

  const side: Side | null = dx > 0 ? "right" : dx < 0 ? "left" : null;
  const strength = Math.min(1, Math.abs(dx) / 120);

  return (
    <li className="relative">
      {side && (
        <div
          aria-hidden
          className={`absolute inset-0 flex items-center rounded-2xl px-6 text-base font-semibold text-white ${
            side === "right" ? "justify-start bg-emerald-600" : "justify-end bg-red-600"
          }`}
          style={{ opacity: 0.4 + 0.6 * strength }}
        >
          {side === "right" ? "👍 Like" : "Dislike 👎"}
        </div>
      )}
      <div
        ref={card}
        className="card relative"
        aria-description={enabled ? `Swipe right to like ${label}, left to dislike` : undefined}
        style={{
          transform: dx ? `translateX(${dx}px) rotate(${dx / 40}deg)` : undefined,
          transition: dragging ? "none" : "transform 200ms ease-out, opacity 200ms ease-out",
          opacity: leaving ? 0 : 1,
          touchAction: enabled ? "pan-y" : undefined,
        }}
        onPointerDown={onPointerDown}
        onPointerMove={onPointerMove}
        onPointerUp={onPointerUp}
        onPointerCancel={() => {
          reset();
          setDx(0);
        }}
        // A swipe that ends over a button must not also press it.
        onClickCapture={(e) => {
          if (justSwiped.current) {
            e.preventDefault();
            e.stopPropagation();
          }
        }}
      >
        {children}
      </div>
    </li>
  );
}
