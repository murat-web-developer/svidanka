"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { Pencil, Plus, Sparkles } from "lucide-react";
import {
  CUSTOM_VIBE_EMOJIS,
  DEFAULT_VIBE_OPTIONS,
  parseVibeOption,
  VIBE_POOL,
} from "@/lib/invitation";
import { StepNavFooter } from "@/components/builder/StepNavFooter";
import { StickerPicker } from "@/components/builder/StickerPicker";
import type { StickerItem } from "@/lib/stickers";

interface Step4ActivityProps {
  activityOptions: string[];
  activityStickerUrl: string;
  stickers: StickerItem[];
  onChange: (options: string[]) => void;
  onStickerChange: (url: string) => void;
  onBack: () => void;
  onNext: () => void;
}

interface ActiveDrag {
  value: string;
  fromSlot?: number;
  pointerType: string;
  startX: number;
  startY: number;
  x: number;
  y: number;
  width: number;
  height: number;
  active: boolean;
}

/** Step 4: 2x2 grid of 4 active vibe tiles with 1-gesture Pointer Drag-and-Drop and no duplicates in pool. */
export function Step4Activity({
  activityOptions,
  activityStickerUrl,
  stickers,
  onChange,
  onStickerChange,
  onBack,
  onNext,
}: Step4ActivityProps) {
  const prefersReducedMotion = useReducedMotion();
  const [customPool, setCustomPool] = useState<string[]>([]);
  const [customEmoji, setCustomEmoji] = useState(CUSTOM_VIBE_EMOJIS[0]);
  const [customText, setCustomText] = useState("");
  const [selectedSlot, setSelectedSlot] = useState<number | null>(null);
  const [selectedPoolItem, setSelectedPoolItem] = useState<string | null>(null);
  const [dragState, setDragState] = useState<ActiveDrag | null>(null);
  const [hoveredSlot, setHoveredSlot] = useState<number | null>(null);

  const slotRefs = useRef<(HTMLDivElement | null)[]>([null, null, null, null]);
  const dragRef = useRef<ActiveDrag | null>(null);
  const hoveredSlotRef = useRef<number | null>(null);
  const suppressClickRef = useRef(false);
  const pointerPosRef = useRef<{ x: number; y: number }>({ x: 0, y: 0 });
  const rafScrollRef = useRef<number | null>(null);
  const holdTimerRef = useRef<number | null>(null);

  // Ensure exactly 4 active slots at all times
  const activeSlots: string[] = Array.from({ length: 4 }, (_, i) => {
    return activityOptions[i] ?? DEFAULT_VIBE_OPTIONS[i];
  });

  // No duplicates: pool only shows items NOT currently in the 4 active slots
  const allPoolItems = Array.from(new Set([...VIBE_POOL, ...customPool]));
  const availablePoolItems = allPoolItems.filter((item) => !activeSlots.includes(item));

  const placeInSlot = useCallback(
    (slotIdx: number, value: string, fromSlot?: number) => {
      const next = [...activeSlots];
      const existingIdx = next.indexOf(value);

      if (fromSlot !== undefined && fromSlot >= 0 && fromSlot < 4) {
        const temp = next[slotIdx];
        next[slotIdx] = next[fromSlot];
        next[fromSlot] = temp;
      } else if (existingIdx !== -1 && existingIdx !== slotIdx) {
        const temp = next[slotIdx];
        next[slotIdx] = next[existingIdx];
        next[existingIdx] = temp;
      } else {
        next[slotIdx] = value;
      }

      onChange(next);
      setSelectedSlot(null);
      setSelectedPoolItem(null);
    },
    [activeSlots, onChange],
  );

  const placeInSlotRef = useRef(placeInSlot);
  placeInSlotRef.current = placeInSlot;

  const findHoveredSlot = (clientX: number, clientY: number): number | null => {
    for (let i = 0; i < 4; i++) {
      const el = slotRefs.current[i];
      if (!el) continue;
      const rect = el.getBoundingClientRect();
      if (
        clientX >= rect.left &&
        clientX <= rect.right &&
        clientY >= rect.top &&
        clientY <= rect.bottom
      ) {
        return i;
      }
    }
    return null;
  };

  useEffect(() => {
    if (!dragState) return;

    const updateHoveredSlot = (clientX: number, clientY: number) => {
      const target = findHoveredSlot(clientX, clientY);
      hoveredSlotRef.current = target;
      setHoveredSlot(target);
    };

    const clearPendingHold = () => {
      if (holdTimerRef.current !== null) {
        window.clearTimeout(holdTimerRef.current);
        holdTimerRef.current = null;
      }
    };

    const cancelDrag = () => {
      clearPendingHold();
      if (rafScrollRef.current !== null) {
        window.cancelAnimationFrame(rafScrollRef.current);
        rafScrollRef.current = null;
      }
      dragRef.current = null;
      hoveredSlotRef.current = null;
      setDragState(null);
      setHoveredSlot(null);
    };

    const handlePointerMove = (e: PointerEvent) => {
      const current = dragRef.current;
      if (!current) return;

      pointerPosRef.current = { x: e.clientX, y: e.clientY };

      const dist = Math.hypot(e.clientX - current.startX, e.clientY - current.startY);

      // On touch/pen, require ~250ms stationary hold; if finger moves >5px before hold, cancel and let page scroll
      if (!current.active && current.pointerType !== "mouse") {
        if (dist > 5) {
          cancelDrag();
        }
        return;
      }

      const isNowActive = current.active || (current.pointerType === "mouse" && dist > 6);

      if (isNowActive) {
        suppressClickRef.current = true;
      }

      const updated: ActiveDrag = {
        ...current,
        x: e.clientX,
        y: e.clientY,
        active: isNowActive,
      };
      dragRef.current = updated;
      setDragState(updated);

      if (isNowActive) {
        updateHoveredSlot(e.clientX, e.clientY);
      }
    };

    const handleTouchMove = (e: TouchEvent) => {
      if (dragRef.current?.active && e.cancelable) {
        e.preventDefault();
      }
    };

    const tickAutoScroll = () => {
      const current = dragRef.current;
      if (current?.active) {
        const { x, y } = pointerPosRef.current;
        const vh = window.innerHeight;
        let scrolled = false;

        if (y < 100) {
          window.scrollBy(0, -10);
          scrolled = true;
        } else if (y > vh - 100) {
          window.scrollBy(0, 10);
          scrolled = true;
        }

        if (scrolled) {
          updateHoveredSlot(x, y);
        }
      }
      rafScrollRef.current = window.requestAnimationFrame(tickAutoScroll);
    };

    rafScrollRef.current = window.requestAnimationFrame(tickAutoScroll);

    const handlePointerUp = () => {
      const current = dragRef.current;
      const target = hoveredSlotRef.current;

      if (current?.active && target !== null && target !== current.fromSlot) {
        placeInSlotRef.current(target, current.value, current.fromSlot);
      }

      cancelDrag();

      window.setTimeout(() => {
        suppressClickRef.current = false;
      }, 60);
    };

    window.addEventListener("pointermove", handlePointerMove);
    window.addEventListener("touchmove", handleTouchMove, { passive: false });
    window.addEventListener("pointerup", handlePointerUp);
    window.addEventListener("pointercancel", handlePointerUp);

    return () => {
      clearPendingHold();
      if (rafScrollRef.current !== null) {
        window.cancelAnimationFrame(rafScrollRef.current);
        rafScrollRef.current = null;
      }
      window.removeEventListener("pointermove", handlePointerMove);
      window.removeEventListener("touchmove", handleTouchMove);
      window.removeEventListener("pointerup", handlePointerUp);
      window.removeEventListener("pointercancel", handlePointerUp);
    };
  }, [Boolean(dragState)]);

  const isInsideCenterZone = (rect: DOMRect, clientX: number, clientY: number) => {
    if (rect.width <= 0 || rect.height <= 0) return false;
    const relX = (clientX - rect.left) / rect.width;
    const relY = (clientY - rect.top) / rect.height;
    // Central 65% of width & height: [0.175 .. 0.825]
    return relX >= 0.175 && relX <= 0.825 && relY >= 0.175 && relY <= 0.825;
  };

  const startPointerDrag = (
    e: React.PointerEvent<HTMLElement>,
    value: string,
    fromSlot?: number,
    cardEl?: HTMLElement | null,
  ) => {
    if (e.button !== 0 && e.pointerType === "mouse") return;
    const rect = (cardEl ?? e.currentTarget).getBoundingClientRect();
    if (!isInsideCenterZone(rect, e.clientX, e.clientY)) {
      return;
    }

    if (holdTimerRef.current !== null) {
      window.clearTimeout(holdTimerRef.current);
      holdTimerRef.current = null;
    }

    pointerPosRef.current = { x: e.clientX, y: e.clientY };

    const nextDrag: ActiveDrag = {
      value,
      fromSlot,
      pointerType: e.pointerType,
      startX: e.clientX,
      startY: e.clientY,
      x: e.clientX,
      y: e.clientY,
      width: rect.width,
      height: rect.height,
      active: false,
    };
    dragRef.current = nextDrag;
    hoveredSlotRef.current = null;
    setDragState(nextDrag);

    if (e.pointerType !== "mouse") {
      holdTimerRef.current = window.setTimeout(() => {
        holdTimerRef.current = null;
        const current = dragRef.current;
        if (!current) return;
        const dist = Math.hypot(
          pointerPosRef.current.x - current.startX,
          pointerPosRef.current.y - current.startY,
        );
        if (dist > 5) return;

        suppressClickRef.current = true;
        const activated: ActiveDrag = {
          ...current,
          x: pointerPosRef.current.x,
          y: pointerPosRef.current.y,
          active: true,
        };
        dragRef.current = activated;
        setDragState(activated);

        const target = findHoveredSlot(pointerPosRef.current.x, pointerPosRef.current.y);
        hoveredSlotRef.current = target;
        setHoveredSlot(target);
      }, 250);
    }
  };

  const handleSlotClick = (idx: number) => {
    if (suppressClickRef.current) return;
    if (selectedPoolItem) {
      placeInSlot(idx, selectedPoolItem);
      return;
    }
    if (selectedSlot !== null && selectedSlot !== idx) {
      placeInSlot(idx, activeSlots[selectedSlot], selectedSlot);
      return;
    }
    setSelectedSlot((prev) => (prev === idx ? null : idx));
  };

  const handlePoolClick = (item: string) => {
    if (suppressClickRef.current) return;
    if (selectedSlot !== null) {
      placeInSlot(selectedSlot, item);
      return;
    }
    setSelectedPoolItem((prev) => (prev === item ? null : item));
  };

  const handleAddCustom = () => {
    const clean = customText.trim().slice(0, 32);
    if (!clean) return;
    const combined = `${customEmoji} ${clean}`.slice(0, 40);
    setCustomPool((prev) => (prev.includes(combined) ? prev : [combined, ...prev]));
    setCustomText("");

    if (selectedSlot !== null) {
      placeInSlot(selectedSlot, combined);
    } else {
      setSelectedPoolItem(combined);
    }
  };

  const isDraggingActive = Boolean(dragState?.active);
  const draggedParsed = dragState?.active ? parseVibeOption(dragState.value) : null;

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono text-xs font-medium text-[#85746E] tabular-nums">
          Шаг 4 из 5
        </span>
        <h1 className="mt-0.5 font-display text-2xl font-medium tracking-tight text-[#4A352E]">
          Что по вайбу?
        </h1>
      </div>

      {/* Top: 4 active square tiles (2x2) */}
      <section className="space-y-4 rounded-3xl border border-[#E7E0D8] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 text-[#85746E]" strokeWidth={1.75} aria-hidden="true" />
            <h2 className="font-sans text-sm font-semibold text-[#4A352E]">
              4 плитки для гостя
            </h2>
          </div>
          <span className="font-sans text-xs text-[#85746E]">
            {selectedPoolItem
              ? "Нажми на слот, чтобы заменить"
              : selectedSlot !== null
                ? `Выбери плитку ниже для слота ${selectedSlot + 1}`
                : "Перетащи карточку или нажми"}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-3">
          {activeSlots.map((item, idx) => {
            const { emoji, label } = parseVibeOption(item);
            const isSelected = selectedSlot === idx;
            const isDraggedSource = isDraggingActive && dragState?.fromSlot === idx;
            const isRunawayTarget =
              isDraggingActive && hoveredSlot === idx && dragState?.fromSlot !== idx;

            return (
              <div
                key={`slot-${idx}`}
                ref={(el) => {
                  slotRefs.current[idx] = el;
                }}
                role="button"
                tabIndex={0}
                data-testid={`vibe-slot-${idx}`}
                onClick={() => handleSlotClick(idx)}
                onContextMenu={(e) => e.preventDefault()}
                onKeyDown={(e) => {
                  if (e.key === "Enter" || e.key === " ") {
                    e.preventDefault();
                    handleSlotClick(idx);
                  }
                }}
                className={`group relative flex min-h-[118px] touch-pan-y select-none cursor-pointer flex-col items-center justify-center overflow-hidden rounded-2xl border p-3.5 text-center transition-[border-color,background-color,box-shadow] duration-150 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D] ${
                  isRunawayTarget
                    ? "border-dashed border-[#F25C4D] bg-[#FFF0EC] ring-2 ring-[#F25C4D]/30"
                    : isSelected
                      ? "border-[#F25C4D] bg-[#FFF0EC] ring-2 ring-[#F25C4D]/25"
                      : selectedPoolItem
                        ? "border-dashed border-[#F25C4D]/60 bg-[#FAF7F2] hover:bg-[#FFF0EC]"
                        : "border-[#E7E0D8] bg-[#FAF7F2] hover:border-[#D6CDC2] hover:bg-white"
                }`}
              >
                <span className="pointer-events-none absolute top-2.5 left-2.5 font-mono text-[10px] font-medium text-[#85746E] tabular-nums">
                  {idx + 1}
                </span>

                <motion.div
                  layout={!prefersReducedMotion}
                  onPointerDown={(e) => {
                    e.stopPropagation();
                    startPointerDrag(e, item, idx, slotRefs.current[idx]);
                  }}
                  animate={
                    prefersReducedMotion
                      ? undefined
                      : isRunawayTarget
                        ? {
                            x: idx % 2 === 0 ? -26 : 26,
                            y: 16,
                            scale: 0.84,
                            opacity: 0.35,
                            rotate: idx % 2 === 0 ? -6 : 6,
                          }
                        : isDraggedSource
                          ? { scale: 0.94, opacity: 0.3 }
                          : { x: 0, y: 0, scale: 1, opacity: 1, rotate: 0 }
                  }
                  transition={{ type: "spring", stiffness: 460, damping: 26 }}
                  className="flex touch-pan-y cursor-grab flex-col items-center gap-2 px-3 py-1.5 active:cursor-grabbing"
                >
                  <span className="pointer-events-none text-3xl leading-none select-none sm:text-4xl" aria-hidden="true">
                    {emoji}
                  </span>
                  <span className="pointer-events-none font-sans text-xs font-semibold leading-snug text-[#4A352E] sm:text-sm">
                    {label}
                  </span>
                </motion.div>
              </div>
            );
          })}
        </div>

        {/* Pool of extra ready-made tiles (strictly no duplicates of activeSlots) */}
        <div className="space-y-3 border-t border-[#E7E0D8] pt-4">
          <span className="block font-sans text-xs font-medium text-[#85746E]">
            Другие варианты — потяни на любую плитку сверху
          </span>

          <div className="grid grid-cols-2 gap-2.5 sm:grid-cols-3">
            <AnimatePresence mode="popLayout">
              {availablePoolItems.map((item) => {
                const { emoji, label } = parseVibeOption(item);
                const isPicked = selectedPoolItem === item;
                const isDraggedPool = isDraggingActive && dragState?.value === item;

                return (
                  <motion.button
                    key={item}
                    layout={!prefersReducedMotion}
                    initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.9 }}
                    animate={{ opacity: isDraggedPool ? 0.3 : 1, scale: 1 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.9 }}
                    transition={{ type: "spring", stiffness: 420, damping: 28 }}
                    type="button"
                    data-testid={`vibe-pool-${item}`}
                    onClick={() => handlePoolClick(item)}
                    onContextMenu={(e) => e.preventDefault()}
                    className={`relative flex min-h-[88px] touch-pan-y select-none cursor-pointer flex-col items-center justify-center gap-1.5 rounded-2xl border p-3 text-center transition-[border-color,background-color] ${
                      isPicked
                        ? "border-[#F25C4D] bg-[#FFF0EC] ring-2 ring-[#F25C4D]/25"
                        : "border-[#E7E0D8] bg-white hover:border-[#4A352E]"
                    }`}
                  >
                    <div
                      onPointerDown={(e) => {
                        e.stopPropagation();
                        const card = e.currentTarget.closest("button");
                        startPointerDrag(e, item, undefined, card);
                      }}
                      className="flex touch-pan-y cursor-grab flex-col items-center gap-1.5 px-3 py-1 active:cursor-grabbing"
                    >
                      <span className="pointer-events-none text-2xl leading-none select-none" aria-hidden="true">
                        {emoji}
                      </span>
                      <span className="pointer-events-none font-sans text-xs font-medium leading-tight text-[#4A352E]">
                        {label}
                      </span>
                    </div>
                  </motion.button>
                );
              })}
            </AnimatePresence>
          </div>
        </div>

        {/* Custom vibe creator */}
        <div className="space-y-2.5 border-t border-[#E7E0D8] pt-4">
          <span className="block font-sans text-xs font-medium text-[#85746E]">
            Или сделай свою плитку
          </span>

          <div className="flex flex-wrap gap-1.5">
            {CUSTOM_VIBE_EMOJIS.map((em) => (
              <button
                key={em}
                type="button"
                onClick={() => setCustomEmoji(em)}
                className={`inline-flex h-8 w-8 items-center justify-center rounded-lg border text-base transition-colors ${
                  customEmoji === em
                    ? "border-[#F25C4D] bg-[#FFF0EC]"
                    : "border-[#E7E0D8] bg-[#FAF7F2] hover:border-[#4A352E]"
                }`}
              >
                {em}
              </button>
            ))}
          </div>

          <div className="flex flex-col gap-2.5 sm:flex-row sm:items-center">
            <label
              htmlFor="vibe-custom-input"
              className="flex h-12 w-full min-w-0 items-center gap-2.5 rounded-xl border-2 border-[#D6CDC2] bg-white px-3.5 shadow-2xs transition-[border-color,box-shadow] focus-within:border-[#F25C4D] focus-within:ring-2 focus-within:ring-[#F25C4D]/20 sm:h-11 sm:flex-1"
            >
              <Pencil className="h-4 w-4 shrink-0 text-[#85746E]" strokeWidth={1.75} aria-hidden="true" />
              <input
                id="vibe-custom-input"
                type="text"
                data-testid="vibe-custom-input"
                maxLength={32}
                value={customText}
                onChange={(e) => setCustomText(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter") {
                    e.preventDefault();
                    handleAddCustom();
                  }
                }}
                placeholder="Введи текст: например, в планетарий"
                className="h-full w-full min-w-0 bg-transparent font-sans text-base text-[#4A352E] placeholder:text-[#85746E]/85 focus:outline-none sm:text-sm"
              />
            </label>
            <button
              type="button"
              data-testid="vibe-custom-add-btn"
              disabled={!customText.trim()}
              onClick={handleAddCustom}
              className="inline-flex h-11 shrink-0 items-center justify-center gap-1.5 rounded-xl border border-[#D6CDC2] bg-[#FAF7F2] px-4 font-sans text-xs font-semibold text-[#4A352E] transition-colors hover:border-[#4A352E] hover:bg-white disabled:opacity-45"
            >
              <Plus className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
              {selectedSlot !== null ? `В слот ${selectedSlot + 1}` : "Добавить"}
            </button>
          </div>
        </div>

        {/* Compact sticker/GIF picker */}
        <div className="space-y-2 border-t border-[#E7E0D8] pt-4">
          <h3 className="font-sans text-xs font-semibold text-[#4A352E]">
            Стикер на экране вайба
          </h3>
          <StickerPicker
            stickers={stickers}
            value={activityStickerUrl}
            onChange={onStickerChange}
          />
        </div>
      </section>

      {/* Floating dragged tile overlay */}
      {dragState?.active && draggedParsed && (
        <div
          aria-hidden="true"
          style={{
            position: "fixed",
            left: dragState.x,
            top: dragState.y,
            width: Math.min(dragState.width, 190),
            transform: "translate(-50%, -50%) scale(1.05)",
          }}
          className="pointer-events-none z-50 flex min-h-[92px] flex-col items-center justify-center gap-1.5 rounded-2xl border border-[#F25C4D] bg-white p-3.5 text-center shadow-[0_18px_36px_-10px_rgba(28,25,23,0.28)] ring-2 ring-[#F25C4D]/25"
        >
          <span className="text-3xl leading-none select-none">{draggedParsed.emoji}</span>
          <span className="font-sans text-xs font-semibold leading-snug text-[#4A352E]">
            {draggedParsed.label}
          </span>
        </div>
      )}

      <StepNavFooter onBack={onBack} onNext={onNext} />
    </div>
  );
}
