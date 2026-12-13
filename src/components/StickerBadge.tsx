"use client";

import { useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";

export type StickerReaction = "idle" | "surprised" | "happy";

interface StickerBadgeProps {
  src?: string | null;
  reaction?: StickerReaction;
  size?: "sm" | "lg";
  surfaceClassName?: string;
  loading?: "eager" | "lazy";
}

export function StickerBadge({
  src,
  reaction = "idle",
  size = "sm",
  surfaceClassName = "",
  loading = "eager",
}: StickerBadgeProps) {
  const prefersReducedMotion = useReducedMotion();
  const [failedSrc, setFailedSrc] = useState<string | null>(null);

  const trimmed = src?.trim() || null;
  if (!trimmed || failedSrc === trimmed) {
    return null;
  }

  const isGif = /\.gif(?:$|\?)/i.test(trimmed);

  const sizeClass = isGif
    ? "h-[148px] w-[148px] sm:h-[184px] sm:w-[184px]"
    : size === "lg"
      ? "h-24 w-24 sm:h-32 sm:w-32"
      : "h-20 w-20 sm:h-24 sm:w-24";

  const reactionAnimate = prefersReducedMotion
    ? { opacity: 1, scale: 1, y: 0, rotate: 0 }
    : reaction === "happy"
      ? {
          opacity: 1,
          y: [0, -18, 0, -9, 0],
          scale: [1, 1.16, 0.96, 1.06, 1],
          rotate: [0, -6, 6, 0],
        }
      : reaction === "surprised"
        ? {
            opacity: 1,
            rotate: [0, -11, 11, -7, 5, 0],
            scale: [1, 1.08, 0.97, 1.03, 1],
            y: [0, -4, 0],
          }
        : { opacity: 1, scale: 1, y: 0, rotate: 0 };

  return (
    <AnimatePresence mode="wait">
      <motion.div
        key={trimmed}
        data-testid="invitation-sticker"
        initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.85, y: 6 }}
        animate={reactionAnimate}
        exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.85, y: -4 }}
        transition={
          reaction === "idle"
            ? { duration: 0.25, ease: "easeOut" }
            : { duration: 0.48, ease: "easeInOut" }
        }
        className={`flex items-center justify-center border-0 bg-transparent shadow-none ${sizeClass}`}
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={trimmed}
          alt=""
          aria-hidden="true"
          loading={loading}
          decoding="async"
          onError={() => setFailedSrc(trimmed)}
          className="h-full w-full object-contain select-none"
        />
      </motion.div>
    </AnimatePresence>
  );
}
