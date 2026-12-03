"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { ArrowUp, Heart, Sparkles } from "lucide-react";
import type { IntroType, InvitationTheme } from "@/lib/invitation";
import { THEME_STYLES } from "@/lib/invitation";

interface IntroStageProps {
  introType: IntroType;
  theme: InvitationTheme;
  compact?: boolean;
  onComplete: () => void;
}

export function IntroStage({
  introType,
  theme,
  compact = false,
  onComplete,
}: IntroStageProps) {
  const prefersReducedMotion = useReducedMotion();
  const styles = THEME_STYLES[theme] ?? THEME_STYLES.classic;

  if (introType === "none") return null;

  return (
    <motion.div
      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
      animate={{ opacity: 1, scale: 1 }}
      transition={{ duration: 0.28 }}
      className={`flex w-full flex-col items-center justify-center text-center ${
        compact ? "min-h-[340px] px-2" : "min-h-[380px] px-4"
      }`}
    >
      {introType === "heart" && (
        <HeartIntro compact={compact} styles={styles} onComplete={onComplete} />
      )}
      {introType === "fog" && (
        <FogIntro compact={compact} styles={styles} onComplete={onComplete} />
      )}
      {introType === "letter" && (
        <LetterIntro compact={compact} styles={styles} onComplete={onComplete} />
      )}

      <button
        type="button"
        data-testid="intro-skip-btn"
        onClick={onComplete}
        className={`mt-4 font-sans text-xs opacity-75 underline underline-offset-4 transition-opacity hover:opacity-100 ${styles.mutedText}`}
      >
        Открыть без интро
      </button>
    </motion.div>
  );
}

interface SubIntroProps {
  compact: boolean;
  styles: (typeof THEME_STYLES)[InvitationTheme];
  onComplete: () => void;
}

/* 1. Согреть сердечко: зажать и подержать 1.5 сек */
function HeartIntro({ compact, styles, onComplete }: SubIntroProps) {
  const [fill, setFill] = useState(0);
  const [holding, setHolding] = useState(false);
  const rafRef = useRef<number | null>(null);
  const startTimeRef = useRef<number>(0);
  const completedRef = useRef(false);
  const isHoldingRef = useRef(false);
  const onCompleteRef = useRef(onComplete);
  onCompleteRef.current = onComplete;

  const DURATION_MS = 1500;

  const stopHolding = useCallback(() => {
    if (!isHoldingRef.current) return;
    isHoldingRef.current = false;
    setHolding(false);
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (!completedRef.current) {
      setFill(0);
    }
  }, []);

  const startHolding = useCallback(() => {
    if (completedRef.current || isHoldingRef.current) return;
    isHoldingRef.current = true;
    setHolding(true);
    startTimeRef.current = performance.now();

    const tick = (now: number) => {
      if (!isHoldingRef.current || completedRef.current) return;
      const elapsed = now - startTimeRef.current;
      const next = Math.min(100, (elapsed / DURATION_MS) * 100);
      setFill(next);
      if (next >= 100) {
        completedRef.current = true;
        isHoldingRef.current = false;
        setHolding(false);
        rafRef.current = null;
        window.setTimeout(() => onCompleteRef.current(), 180);
        return;
      }
      rafRef.current = requestAnimationFrame(tick);
    };

    rafRef.current = requestAnimationFrame(tick);
  }, []);

  useEffect(() => {
    return () => {
      isHoldingRef.current = false;
      if (rafRef.current !== null) cancelAnimationFrame(rafRef.current);
    };
  }, []);

  return (
    <div className={`w-full max-w-sm rounded-3xl border p-5 ${styles.playfield}`}>
      <h2 className="font-display text-lg leading-snug sm:text-xl">
        Согрей сердце
      </h2>
      <p className={`mt-1 font-sans text-xs ${styles.mutedText}`}>
        Удерживай 1.5 сек
      </p>

      <div className="mt-5 flex flex-col items-center">
        <button
          type="button"
          data-testid="intro-heart-btn"
          onPointerDown={(e) => {
            e.preventDefault();
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // Ignore if pointer capture is unavailable
            }
            startHolding();
          }}
          onPointerUp={stopHolding}
          onPointerCancel={stopHolding}
          onPointerLeave={stopHolding}
          onContextMenu={(e) => e.preventDefault()}
          style={{ WebkitTouchCallout: "none", WebkitUserSelect: "none" }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              completedRef.current = true;
              isHoldingRef.current = false;
              setFill(100);
              window.setTimeout(() => onCompleteRef.current(), 180);
            }
          }}
          className={`relative flex touch-none select-none items-center justify-center rounded-full border-2 border-white/30 bg-white/10 transition-transform duration-150 ${
            holding ? "scale-105" : "hover:scale-[1.03]"
          } ${compact ? "h-24 w-24" : "h-28 w-28"}`}
          aria-label="Зажми и удерживай сердечко 1.5 секунды"
        >
          {/* Rising liquid fill */}
          <div className="pointer-events-none absolute inset-1.5 overflow-hidden rounded-full">
            <div
              className="absolute inset-x-0 bottom-0 bg-[#F25C4D]"
              style={{ height: `${fill}%` }}
            />
          </div>
          <Heart
            className={`relative z-10 transition-colors ${
              fill > 50 ? "fill-white text-white" : "text-white"
            } ${compact ? "h-10 w-10" : "h-12 w-12"}`}
            strokeWidth={2}
            aria-hidden="true"
          />
        </button>

        <span className="mt-3 font-mono text-xs tabular-nums opacity-85">
          {Math.round(fill)}%
        </span>
      </div>
    </div>
  );
}

/* 3. Запотевшее стекло: стереть дымку пальцем/курсором */
function FogIntro({ compact, styles, onComplete }: SubIntroProps) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const drawingRef = useRef(false);
  const lastPointRef = useRef<{ x: number; y: number } | null>(null);
  const completedRef = useRef(false);
  const strokesRef = useRef(0);
  const [clearedPct, setClearedPct] = useState(0);

  const canvasWidth = 280;
  const canvasHeight = compact ? 184 : 216;

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    ctx.globalCompositeOperation = "source-over";
    ctx.clearRect(0, 0, canvasWidth, canvasHeight);

    const grad = ctx.createLinearGradient(0, 0, canvasWidth, canvasHeight);
    grad.addColorStop(0, "rgba(255, 255, 255, 0.45)");
    grad.addColorStop(1, "rgba(241, 245, 249, 0.36)");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, canvasWidth, canvasHeight);

    // Soft mist clouds
    ctx.fillStyle = "rgba(255, 255, 255, 0.22)";
    for (let i = 0; i < 6; i++) {
      const mx = ((i * 53 + 25) % (canvasWidth - 40)) + 20;
      const my = ((i * 41 + 20) % (canvasHeight - 40)) + 20;
      ctx.beginPath();
      ctx.arc(mx, my, 26 + (i % 3) * 8, 0, Math.PI * 2);
      ctx.fill();
    }

    // Subtle condensation droplets
    ctx.fillStyle = "rgba(255, 255, 255, 0.55)";
    for (let i = 0; i < 24; i++) {
      const x = ((i * 73) % (canvasWidth - 20)) + 10;
      const y = ((i * 47) % (canvasHeight - 20)) + 10;
      const r = (i % 3) + 1.2;
      ctx.beginPath();
      ctx.arc(x, y, r, 0, Math.PI * 2);
      ctx.fill();
    }
  }, [canvasWidth, canvasHeight]);

  const checkCleared = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || completedRef.current) return;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    const data = ctx.getImageData(0, 0, canvasWidth, canvasHeight).data;
    let transparent = 0;
    const step = 16; // sample every 16th pixel for speed
    let total = 0;
    for (let i = 3; i < data.length; i += 4 * step) {
      total++;
      if (data[i] < 40) transparent++;
    }
    const pct = Math.round((transparent / Math.max(1, total)) * 100);
    setClearedPct(pct);
    if (pct >= 42) {
      completedRef.current = true;
      window.setTimeout(onComplete, 200);
    }
  }, [canvasWidth, canvasHeight, onComplete]);

  const eraseAt = (clientX: number, clientY: number) => {
    const canvas = canvasRef.current;
    if (!canvas || completedRef.current) return;
    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return;
    const x = ((clientX - rect.left) / rect.width) * canvasWidth;
    const y = ((clientY - rect.top) / rect.height) * canvasHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const radius = compact ? 22 : 28;
    ctx.globalCompositeOperation = "destination-out";

    if (lastPointRef.current) {
      ctx.lineCap = "round";
      ctx.lineJoin = "round";
      ctx.lineWidth = radius * 2;
      ctx.beginPath();
      ctx.moveTo(lastPointRef.current.x, lastPointRef.current.y);
      ctx.lineTo(x, y);
      ctx.stroke();
    } else {
      ctx.beginPath();
      ctx.arc(x, y, radius, 0, Math.PI * 2);
      ctx.fill();
    }

    lastPointRef.current = { x, y };
    strokesRef.current += 1;
    if (strokesRef.current % 6 === 0) {
      checkCleared();
    }
  };

  const mistOpacity = Math.max(0, 1 - clearedPct / 40);

  return (
    <div className={`w-full max-w-sm rounded-3xl border p-4 ${styles.playfield}`}>
      <h2 className="font-display text-lg leading-snug sm:text-xl">
        Протри стекло
      </h2>
      <p className={`mt-0.5 font-sans text-xs ${styles.mutedText}`}>
        Сотри дымку ({clearedPct}%)
      </p>

      <div
        className="relative mx-auto mt-3 w-full overflow-hidden rounded-2xl border border-white/35 bg-white/10"
        style={{ height: canvasHeight }}
      >
        {/* Card silhouette underneath */}
        <div
          className="pointer-events-none absolute inset-0 flex items-center justify-center p-4 transition-[filter] duration-150"
          style={{
            filter: `blur(${Math.max(0, 4 - (clearedPct / 42) * 4).toFixed(1)}px)`,
          }}
        >
          <div className="flex w-full max-w-[180px] flex-col items-center rounded-xl border border-white/40 bg-white/25 px-4 py-3 text-center shadow-sm">
            <Sparkles className="h-6 w-6 opacity-95" aria-hidden="true" />
            <p className="mt-1.5 font-display text-sm leading-tight">Внутри вопрос</p>
          </div>
        </div>

        {/* Frosted translucent glass mist layer */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 bg-white/45 backdrop-blur-md transition-opacity duration-150"
          style={{ opacity: mistOpacity * 0.65 }}
        />

        <canvas
          ref={canvasRef}
          data-testid="intro-fog-canvas"
          width={canvasWidth}
          height={canvasHeight}
          onPointerDown={(e) => {
            drawingRef.current = true;
            lastPointRef.current = null;
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // Ignore if pointer capture is unavailable
            }
            eraseAt(e.clientX, e.clientY);
          }}
          onPointerMove={(e) => {
            if (drawingRef.current || e.pointerType === "mouse") {
              eraseAt(e.clientX, e.clientY);
            }
          }}
          onPointerUp={() => {
            drawingRef.current = false;
            lastPointRef.current = null;
            checkCleared();
          }}
          onPointerCancel={() => {
            drawingRef.current = false;
            lastPointRef.current = null;
          }}
          onPointerLeave={() => {
            lastPointRef.current = null;
          }}
          className="relative z-10 block h-full w-full touch-none cursor-crosshair"
        />
      </div>
    </div>
  );
}

/* 4. Вытянуть записку: потянуть карточку вверх из конверта */
function LetterIntro({ compact, styles, onComplete }: SubIntroProps) {
  const draggingRef = useRef(false);
  const startYRef = useRef(0);
  const [pullY, setPullY] = useState(0);
  const completedRef = useRef(false);

  const threshold = compact ? 70 : 92;

  const finish = useCallback(() => {
    if (completedRef.current) return;
    completedRef.current = true;
    setPullY(threshold);
    window.setTimeout(onComplete, 220);
  }, [threshold, onComplete]);

  return (
    <div className={`w-full max-w-sm rounded-3xl border p-5 ${styles.playfield}`}>
      <h2 className="font-display text-lg leading-snug sm:text-xl">
        Тебе записка
      </h2>
      <p className={`mt-1 font-sans text-xs ${styles.mutedText}`}>
        Потяни вверх из конверта
      </p>

      <div className="relative mx-auto mt-7 flex h-44 w-full max-w-[208px] items-end justify-center select-none">
        {/* Envelope back pocket */}
        <div className="absolute inset-x-0 bottom-0 h-28 rounded-2xl border-2 border-[#4C0519] bg-[#7F1D2E] shadow-md">
          <div className="absolute inset-x-2 top-2 bottom-2 rounded-xl bg-[#4C0519]/45" aria-hidden="true" />
        </div>

        {/* Draggable warm sunny-cream / peach note card */}
        <button
          type="button"
          data-testid="intro-letter-card"
          onPointerDown={(e) => {
            e.preventDefault();
            try {
              e.currentTarget.setPointerCapture(e.pointerId);
            } catch {
              // Ignore if pointer capture is unavailable
            }
            draggingRef.current = true;
            startYRef.current = e.clientY + pullY;
          }}
          onPointerMove={(e) => {
            if (!draggingRef.current || completedRef.current) return;
            const dy = Math.max(0, startYRef.current - e.clientY);
            const clamped = Math.min(threshold + 16, dy);
            setPullY(clamped);
            if (clamped >= threshold) {
              draggingRef.current = false;
              finish();
            }
          }}
          onPointerUp={() => {
            draggingRef.current = false;
            if (!completedRef.current) setPullY(0);
          }}
          onPointerCancel={() => {
            draggingRef.current = false;
            if (!completedRef.current) setPullY(0);
          }}
          onKeyDown={(e) => {
            if (e.key === "Enter" || e.key === " ") {
              e.preventDefault();
              finish();
            }
          }}
          style={{ transform: `translateY(-${pullY}px)` }}
          className="relative z-10 mb-7 flex h-28 w-[82%] touch-none cursor-grab flex-col items-center justify-start rounded-2xl border-2 border-[#1C1917] bg-gradient-to-b from-[#FFF7ED] to-[#FFEDD5] px-3 pt-2.5 text-[#1C1917] shadow-[0_10px_24px_-6px_rgba(28,25,23,0.45)] active:cursor-grabbing"
          aria-label="Потяни записку вверх, чтобы открыть приглашение"
        >
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#FFE4E6]">
            <Heart className="h-3.5 w-3.5 fill-[#E11D48] text-[#E11D48]" aria-hidden="true" />
          </span>
          <span className="mt-1 inline-flex items-center gap-1 font-sans text-xs font-semibold text-[#1C1917]">
            <ArrowUp className="h-3 w-3 text-[#E11D48]" strokeWidth={2.4} aria-hidden="true" />
            {pullY > threshold * 0.6 ? "Достаём" : "Потяни вверх"}
          </span>
        </button>

        {/* Envelope front pocket flap */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 z-20 h-16 overflow-hidden rounded-b-2xl border-2 border-t-0 border-[#4C0519] bg-gradient-to-b from-[#9F1239] to-[#BE123C] shadow-inner"
        >
          <svg
            viewBox="0 0 208 24"
            preserveAspectRatio="none"
            className="block h-5 w-full text-[#4C0519]/40"
          >
            <path d="M0 0 L104 20 L208 0" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </div>
      </div>
    </div>
  );
}
