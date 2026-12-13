"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import { Calendar, Check, Heart, Plus, RotateCcw, Sparkles } from "lucide-react";
import {
  DEFAULT_CONFIRM_TEXT,
  DEFAULT_CONFIRM_YES_LABEL,
  DEFAULT_FINAL_DESCRIPTION,
  DEFAULT_FINAL_TITLE,
  DEFAULT_VIBE_OPTIONS,
  formatFinalText,
  getDefaultDateOptions,
  type IntroType,
  type InvitationTheme,
  type NoBehavior,
  parseVibeOption,
  TEASE_PHRASES,
  THEME_STYLES,
} from "@/lib/invitation";
import { StickerBadge, type StickerReaction } from "@/components/StickerBadge";
import { IntroStage } from "@/components/IntroStage";

export type PreviewStage = "intro" | "question" | "confirm" | "date" | "activity" | "final";

interface SmartphoneDemoProps {
  resetSignal?: number;
  highlighted?: boolean;
  mode?: "demo" | "preview";
  previewStage?: PreviewStage;
  introType?: IntroType;
  question?: string;
  yesLabel?: string;
  noLabel?: string;
  confirmText?: string | null;
  confirmYesLabel?: string;
  confirmStickerUrl?: string | null;
  dateStickerUrl?: string | null;
  activityStickerUrl?: string | null;
  dateOptions?: string[];
  activityOptions?: string[];
  noBehavior?: NoBehavior;
  theme?: InvitationTheme;
  stickerUrl?: string | null;
  finalTitle?: string;
  finalDescription?: string;
}

const FLOATING_PARTICLES = [
  { id: "p1", left: "12%", top: "18%", size: 14, duration: 5.2, delay: 0, symbol: "♡" },
  { id: "p2", left: "82%", top: "22%", size: 12, duration: 6.4, delay: 0.8, symbol: "✦" },
  { id: "p3", left: "18%", top: "68%", size: 16, duration: 5.8, delay: 1.4, symbol: "❀" },
  { id: "p4", left: "84%", top: "62%", size: 14, duration: 4.9, delay: 0.4, symbol: "♡" },
  { id: "p5", left: "50%", top: "12%", size: 10, duration: 6.8, delay: 1.9, symbol: "✦" },
];

const MULTIPLY_POSITIONS = [
  { left: "10%", top: "16%" },
  { left: "62%", top: "18%" },
  { left: "14%", top: "62%" },
  { left: "60%", top: "60%" },
  { left: "36%", top: "10%" },
  { left: "36%", top: "66%" },
];

export function SmartphoneDemo({
  resetSignal = 0,
  highlighted = false,
  mode = "demo",
  previewStage,
  introType = "none",
  question = "Пойдёшь гулять в эту пятницу?",
  yesLabel = "Да!",
  noLabel: customNoLabel = "Нет",
  confirmText = null,
  confirmYesLabel = DEFAULT_CONFIRM_YES_LABEL,
  confirmStickerUrl,
  dateStickerUrl,
  activityStickerUrl,
  dateOptions,
  activityOptions,
  noBehavior = "runaway",
  theme = "classic",
  stickerUrl = "/stickers/cute-envelope.svg",
  finalTitle = DEFAULT_FINAL_TITLE,
  finalDescription = DEFAULT_FINAL_DESCRIPTION,
}: SmartphoneDemoProps) {
  const prefersReducedMotion = useReducedMotion();
  const playfieldRef = useRef<HTMLDivElement>(null);
  const yesBtnRef = useRef<HTMLButtonElement>(null);
  const noBtnRef = useRef<HTMLButtonElement>(null);
  const noPlaceholderRef = useRef<HTMLSpanElement>(null);
  const reactionTimerRef = useRef<number | null>(null);
  const lastAttemptAtRef = useRef<number>(0);

  const [demoDateFallback, setDemoDateFallback] = useState<string>("Скоро • 19:00");
  useEffect(() => {
    const defaults = getDefaultDateOptions(new Date());
    if (defaults[0]) setDemoDateFallback(defaults[0]);
  }, []);

  const resolvedDateOptions = useMemo(
    () => dateOptions ?? [demoDateFallback],
    [dateOptions, demoDateFallback],
  );
  const resolvedActivityOptions = useMemo(
    () =>
      (activityOptions && activityOptions.length > 0
        ? activityOptions
        : [...DEFAULT_VIBE_OPTIONS]
      ).slice(0, 4),
    [activityOptions],
  );

  const [introDone, setIntroDone] = useState(introType === "none");
  const [introKey, setIntroKey] = useState(0);
  const [accepted, setAccepted] = useState(false);
  const [isPositioned, setIsPositioned] = useState(false);
  const [isEscaped, setIsEscaped] = useState(false);
  const [noAttempts, setNoAttempts] = useState(0);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [stickerReaction, setStickerReaction] = useState<StickerReaction>("idle");
  const [selectedDate, setSelectedDate] = useState<string>(
    resolvedDateOptions[0] ?? demoDateFallback,
  );
  const [selectedActivity, setSelectedActivity] = useState<string>(
    resolvedActivityOptions[0] ?? DEFAULT_VIBE_OPTIONS[0],
  );

  const styles = THEME_STYLES[theme] ?? THEME_STYLES.classic;
  const isPreview = mode === "preview";

  const triggerSurprised = useCallback(() => {
    if (reactionTimerRef.current) {
      window.clearTimeout(reactionTimerRef.current);
    }
    setStickerReaction("surprised");
    reactionTimerRef.current = window.setTimeout(() => {
      setStickerReaction("idle");
    }, 520);
  }, []);

  const resetDemo = useCallback(() => {
    lastAttemptAtRef.current = 0;
    setAccepted(false);
    setIsPositioned(false);
    setIsEscaped(false);
    setNoAttempts(0);
    setPos({ x: 0, y: 0 });
    setStickerReaction("idle");
    setIntroDone(introType === "none");
    setIntroKey((k) => k + 1);
  }, [introType]);

  useEffect(() => {
    if (resetSignal > 0) {
      resetDemo();
    }
  }, [resetSignal, resetDemo]);

  useEffect(() => {
    setIntroDone(introType === "none");
    setIntroKey((k) => k + 1);
  }, [introType]);

  useEffect(() => {
    setIsPositioned(false);
    setIsEscaped(false);
    setNoAttempts(0);
    setPos({ x: 0, y: 0 });
    setAccepted(false);
  }, [noBehavior]);

  useEffect(() => {
    setAccepted(false);
    setIsPositioned(false);
    setIsEscaped(false);
  }, [previewStage]);

  useEffect(() => {
    if (resolvedDateOptions.length > 0 && !resolvedDateOptions.includes(selectedDate)) {
      setSelectedDate(resolvedDateOptions[0]);
    } else if (resolvedDateOptions.length === 0) {
      setSelectedDate(demoDateFallback);
    }
  }, [resolvedDateOptions, selectedDate, demoDateFallback]);

  useEffect(() => {
    if (
      resolvedActivityOptions.length > 0 &&
      !resolvedActivityOptions.includes(selectedActivity)
    ) {
      setSelectedActivity(resolvedActivityOptions[0]);
    }
  }, [resolvedActivityOptions, selectedActivity]);

  const canCountAttempt = useCallback(() => {
    const now = Date.now();
    if (now - lastAttemptAtRef.current < 350) return false;
    lastAttemptAtRef.current = now;
    return true;
  }, []);

  const moveNoButton = useCallback(() => {
    const field = playfieldRef.current;
    const btn = noBtnRef.current;
    if (!field || !btn) return;
    if (!canCountAttempt()) return;

    const pad = 12;
    const fieldW = field.clientWidth;
    const fieldH = field.clientHeight;
    const btnW = btn.offsetWidth;
    const btnH = btn.offsetHeight;

    const maxX = Math.max(pad, fieldW - btnW - pad);
    const maxY = Math.max(pad, fieldH - btnH - Math.max(pad, 34));

    const yesEl = yesBtnRef.current;
    let yesBox: { left: number; top: number; right: number; bottom: number } | null = null;
    if (yesEl) {
      const fRect = field.getBoundingClientRect();
      const yRect = yesEl.getBoundingClientRect();
      yesBox = {
        left: yRect.left - fRect.left - 8,
        top: yRect.top - fRect.top - 8,
        right: yRect.right - fRect.left + 8,
        bottom: yRect.bottom - fRect.top + 8,
      };
    }

    let nextX = pad;
    let nextY = Math.max(pad, maxY - btnH);

    for (let i = 0; i < 16; i++) {
      const candidateX = pad + Math.random() * Math.max(0, maxX - pad);
      const candidateY = pad + Math.random() * Math.max(0, maxY - pad);
      const overlapsYes =
        yesBox !== null &&
        candidateX < yesBox.right &&
        candidateX + btnW > yesBox.left &&
        candidateY < yesBox.bottom &&
        candidateY + btnH > yesBox.top;

      if (overlapsYes) continue;

      const dist = Math.hypot(candidateX - pos.x, candidateY - pos.y);
      nextX = candidateX;
      nextY = candidateY;
      if (!isEscaped || dist > 48) break;
    }

    const clampedX = Math.min(maxX, Math.max(pad, Math.round(nextX)));
    const clampedY = Math.min(maxY, Math.max(pad, Math.round(nextY)));

    setIsEscaped(true);
    setNoAttempts((prev) => prev + 1);
    setPos({ x: clampedX, y: clampedY });
    triggerSurprised();
  }, [canCountAttempt, isEscaped, pos.x, pos.y, triggerSurprised]);

  const handleSimpleAttempt = useCallback(() => {
    if (!canCountAttempt()) return;
    setNoAttempts((prev) => prev + 1);
    triggerSurprised();
  }, [canCountAttempt, triggerSurprised]);

  const isRunawayMode = noBehavior === "runaway" || noBehavior === "tease";

  const handleNoPointerEnter = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (isRunawayMode && e.pointerType === "mouse") {
      moveNoButton();
    }
  };

  const handleNoPointerDown = (e: React.PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType !== "mouse") {
      e.preventDefault();
      if (isRunawayMode) {
        moveNoButton();
      } else {
        handleSimpleAttempt();
      }
    }
  };

  const handleNoClick = (e: React.MouseEvent<HTMLButtonElement>) => {
    e.preventDefault();
    if (isRunawayMode) {
      if (e.detail === 0) {
        moveNoButton();
      }
      return;
    }
    handleSimpleAttempt();
  };

  const handleAccept = () => {
    setAccepted(true);
    if (prefersReducedMotion) return;

    const isDesktop = typeof window !== "undefined" && window.innerWidth >= 1024;
    if (isDesktop) {
      confetti({
        particleCount: 70,
        angle: 60,
        spread: 80,
        origin: { x: 0.12, y: 0.62 },
        colors: styles.confettiColors,
      });
      confetti({
        particleCount: 90,
        spread: 120,
        origin: { x: 0.5, y: 0.55 },
        colors: styles.confettiColors,
      });
      confetti({
        particleCount: 70,
        angle: 120,
        spread: 80,
        origin: { x: 0.88, y: 0.62 },
        colors: styles.confettiColors,
      });
    } else {
      confetti({
        particleCount: 75,
        spread: 68,
        origin: { y: 0.62 },
        colors: styles.confettiColors,
      });
    }
  };

  const resolvedYesLabel = yesLabel.trim() || "Да!";
  const resolvedNoLabel = isRunawayMode
    ? noAttempts === 0
      ? customNoLabel.trim() || "Нет"
      : TEASE_PHRASES[(noAttempts - 1) % TEASE_PHRASES.length]
    : customNoLabel.trim() || "Нет";

  useEffect(() => {
    if (!isEscaped) return;
    const field = playfieldRef.current;
    const btn = noBtnRef.current;
    if (!field || !btn) return;
    const pad = 12;
    const maxX = Math.max(pad, field.clientWidth - btn.offsetWidth - pad);
    const maxY = Math.max(pad, field.clientHeight - btn.offsetHeight - Math.max(pad, 34));
    if (pos.x > maxX || pos.y > maxY || pos.x < pad || pos.y < pad) {
      setPos({
        x: Math.min(maxX, Math.max(pad, pos.x)),
        y: Math.min(maxY, Math.max(pad, pos.y)),
      });
    }
  }, [isEscaped, resolvedNoLabel, pos.x, pos.y]);

  const shrinkScale =
    noBehavior === "shrink" ? Math.max(0, 1 - noAttempts * 0.2) : 1;
  const isNoGone = noBehavior === "shrink" && noAttempts >= 5;

  const extraYesCount =
    noBehavior === "multiply" ? Math.min(MULTIPLY_POSITIONS.length, noAttempts) : 0;

  const displayDate = selectedDate || resolvedDateOptions[0] || demoDateFallback;
  const displayActivity =
    selectedActivity || resolvedActivityOptions[0] || DEFAULT_VIBE_OPTIONS[0];
  const parsedDisplayVibe = parseVibeOption(displayActivity);

  const activeScreen: PreviewStage = previewStage
    ? accepted
      ? "final"
      : previewStage === "intro" && introDone
        ? "question"
        : previewStage
    : accepted
      ? "final"
      : !introDone && introType !== "none"
        ? "intro"
        : "question";

  useLayoutEffect(() => {
    if (activeScreen !== "question" || isNoGone || isEscaped) return;
    const field = playfieldRef.current;
    const target = isPositioned ? noPlaceholderRef.current : noBtnRef.current;
    if (!field || !target) return;

    const measure = () => {
      const fRect = field.getBoundingClientRect();
      const tRect = target.getBoundingClientRect();
      const nextX = Math.round(tRect.left - fRect.left);
      const nextY = Math.round(tRect.top - fRect.top);
      setPos({ x: nextX, y: nextY });
      if (!isPositioned) {
        setIsPositioned(true);
      }
    };

    measure();
    window.addEventListener("resize", measure);
    return () => window.removeEventListener("resize", measure);
  }, [activeScreen, isNoGone, isEscaped, isPositioned, customNoLabel]);

  return (
    <div
      data-testid={isPreview ? "preview-phone" : "demo-phone"}
      className={`relative mx-auto w-full max-w-[312px] rounded-[40px] border bg-[#1C1917] p-2 shadow-xl transition-[border-color] duration-300 sm:max-w-[314px] sm:rounded-[44px] sm:p-2.5 sm:shadow-[0_28px_64px_-20px_rgba(28,25,23,0.28),0_10px_24px_-12px_rgba(28,25,23,0.18)] ${
        highlighted
          ? "border-[#F25C4D] ring-4 ring-[#F25C4D]/25"
          : "border-[#292524]"
      }`}
    >
      <div
        className={`relative flex min-h-[580px] flex-col overflow-hidden rounded-[32px] transition-[background,color] duration-500 sm:aspect-[9/19.5] sm:min-h-[590px] sm:rounded-[35px] ${styles.text}`}
        style={{ background: styles.background }}
      >
        {/* Soft highlight sheen (lightweight radial gradient, no GPU blur) */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -top-20 -left-16 h-56 w-56 rounded-full bg-[radial-gradient(circle,rgba(255,255,255,0.18)_0%,transparent_70%)]"
        />

        {/* Floating ambient particles */}
        <div aria-hidden="true" className="pointer-events-none absolute inset-0 overflow-hidden">
          {FLOATING_PARTICLES.map((p) => (
            <motion.span
              key={p.id}
              className={`absolute select-none ${styles.particle}`}
              style={{ left: p.left, top: p.top, fontSize: p.size }}
              animate={
                prefersReducedMotion
                  ? undefined
                  : {
                      y: [0, -14, 0],
                      x: [0, 5, -4, 0],
                      opacity: [0.22, 0.5, 0.22],
                      rotate: [0, 8, -6, 0],
                    }
              }
              transition={{
                duration: p.duration,
                delay: p.delay,
                repeat: Infinity,
                ease: "easeInOut",
              }}
            >
              {p.symbol}
            </motion.span>
          ))}
        </div>

        {/* Status bar + dynamic island pill */}
        <div
          className={`relative z-10 flex items-center justify-between px-5 pt-3.5 pb-2 font-mono text-[11px] font-medium tabular-nums ${styles.mutedText}`}
        >
          <span>16:45</span>
          <div className="h-4 w-20 rounded-full bg-[#1C1917]" aria-hidden="true" />
          <span>LTE</span>
        </div>

        <AnimatePresence mode="wait">
          {activeScreen === "intro" && introType !== "none" && (
            <motion.div
              key={`intro-${introType}-${introKey}`}
              initial={prefersReducedMotion ? false : { opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, scale: 0.96 }}
              transition={{ duration: 0.22 }}
              className="relative z-10 flex flex-1 flex-col items-center justify-center px-4 pb-6"
            >
              <IntroStage
                introType={introType}
                theme={theme}
                compact
                onComplete={() => setIntroDone(true)}
              />
            </motion.div>
          )}

          {activeScreen === "confirm" && (
            <motion.div
              key="confirm"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 pb-6 text-center"
            >
              {(confirmStickerUrl !== undefined ? confirmStickerUrl : stickerUrl) && (
                <div className="mb-3">
                  <StickerBadge
                    src={confirmStickerUrl !== undefined ? confirmStickerUrl : stickerUrl}
                    reaction="happy"
                    size="sm"
                  />
                </div>
              )}
              <div className={`w-full rounded-3xl border p-5 ${styles.playfield}`}>
                <p className="font-display text-lg leading-snug">
                  {confirmText?.trim() || DEFAULT_CONFIRM_TEXT}
                </p>
                <button
                  type="button"
                  onClick={handleAccept}
                  className={`mt-5 inline-flex h-11 w-full items-center justify-center rounded-full px-5 font-sans text-sm font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98] ${styles.yesBtn}`}
                >
                  {confirmYesLabel.trim() || DEFAULT_CONFIRM_YES_LABEL}
                </button>
              </div>
            </motion.div>
          )}

          {activeScreen === "date" && (
            <motion.div
              key="date"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="relative z-10 flex flex-1 flex-col justify-center px-4 pb-5"
            >
              {(dateStickerUrl !== undefined ? dateStickerUrl : "/stickers/yes.gif") && (
                <div className="mb-2.5 flex justify-center">
                  <StickerBadge
                    src={dateStickerUrl !== undefined ? dateStickerUrl : "/stickers/yes.gif"}
                    reaction="happy"
                    size="sm"
                  />
                </div>
              )}
              <div className={`w-full rounded-3xl border p-4 text-left ${styles.playfield}`}>
                <p className={`flex items-center justify-center gap-1.5 text-center font-display text-[17px] leading-snug`}>
                  <Calendar className="h-4 w-4 opacity-75" aria-hidden="true" />
                  Когда встретимся?
                </p>

                <div className="mt-3 flex flex-wrap justify-center gap-1.5">
                  {resolvedDateOptions.map((d) => (
                    <button
                      key={d}
                      type="button"
                      onClick={() => setSelectedDate(d)}
                      className={`rounded-xl border px-2.5 py-1.5 font-sans text-[11px] transition-colors ${
                        selectedDate === d ? styles.chipActive : styles.chipIdle
                      }`}
                    >
                      {d}
                    </button>
                  ))}
                  <span
                    className={`inline-flex items-center gap-1 rounded-xl border border-dashed px-2.5 py-1.5 font-sans text-[11px] ${styles.chipIdle}`}
                  >
                    <Plus className="h-3 w-3" aria-hidden="true" />
                    Своя дата
                  </span>
                </div>

                <div
                  className={`mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full font-sans text-xs font-semibold ${styles.yesBtn}`}
                >
                  Дальше
                </div>
              </div>
            </motion.div>
          )}

          {activeScreen === "activity" && (
            <motion.div
              key="activity"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0, y: -10 }}
              transition={{ duration: 0.22 }}
              className="relative z-10 flex flex-1 flex-col justify-center px-4 pb-5"
            >
              {(activityStickerUrl !== undefined ? activityStickerUrl : "/stickers/chill.gif") && (
                <div className="mb-2.5 flex justify-center">
                  <StickerBadge
                    src={activityStickerUrl !== undefined ? activityStickerUrl : "/stickers/chill.gif"}
                    reaction="happy"
                    size="sm"
                  />
                </div>
              )}
              <div className={`w-full rounded-3xl border p-4 text-left ${styles.playfield}`}>
                <p className="flex items-center justify-center gap-1.5 text-center font-display text-[17px] leading-snug">
                  <Sparkles className="h-4 w-4 opacity-75" aria-hidden="true" />
                  Что по вайбу?
                </p>

                {resolvedActivityOptions.length > 0 && (
                  <div className="mt-3 grid grid-cols-2 gap-1.5">
                    {resolvedActivityOptions.map((act) => {
                      const { emoji, label } = parseVibeOption(act);
                      return (
                        <button
                          key={act}
                          type="button"
                          onClick={() => setSelectedActivity(act)}
                          className={`flex min-h-[62px] flex-col items-center justify-center gap-1 rounded-xl border p-2 text-center transition-colors ${
                            selectedActivity === act ? styles.chipActive : styles.chipIdle
                          }`}
                        >
                          <span className="text-xl leading-none select-none" aria-hidden="true">
                            {emoji}
                          </span>
                          <span className="font-sans text-[10px] leading-tight">
                            {label}
                          </span>
                        </button>
                      );
                    })}
                  </div>
                )}

                <div
                  className={`mt-4 inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full font-sans text-xs font-semibold ${styles.yesBtn}`}
                >
                  <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  Подтвердить
                </div>
              </div>
            </motion.div>
          )}

          {activeScreen === "final" && (
            <motion.div
              key="final"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="relative z-10 flex flex-1 flex-col items-center justify-center px-5 py-6 text-center"
            >
              {isPreview && accepted && previewStage !== "final" ? (
                <>
                  {stickerUrl ? (
                    <div className="mb-3">
                      <StickerBadge
                        src={stickerUrl}
                        reaction="happy"
                        size="sm"
                      />
                    </div>
                  ) : (
                    <div
                      className={`mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border backdrop-blur-md ${styles.playfield}`}
                    >
                      <Heart className="h-6 w-6 fill-current" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                  )}

                  <p className={`rounded-full px-3 py-1 font-mono text-[10px] font-medium ${styles.badgeBg}`}>
                    Превью реакции
                  </p>

                  <h2 className="mt-2.5 font-display text-[19px] font-normal leading-[1.2] tracking-tight break-words">
                    Так будет выглядеть нажатие на «{resolvedYesLabel}»
                  </h2>

                  <p className={`mt-2 font-sans text-xs leading-relaxed break-words ${styles.mutedText}`}>
                    Дальше у гостя откроется экран подтверждения, выбора даты и вайба.
                  </p>
                </>
              ) : (
                <>
                  {stickerUrl ? (
                    <div className="mb-3">
                      <StickerBadge
                        src="/stickers/love.gif"
                        reaction="happy"
                        size="sm"
                      />
                    </div>
                  ) : (
                    <div
                      className={`mb-3 flex h-12 w-12 items-center justify-center rounded-2xl border backdrop-blur-md ${styles.playfield}`}
                    >
                      <Heart className="h-6 w-6 fill-current" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                  )}

                  <p className={`rounded-full px-3 py-1 font-mono text-[10px] font-medium ${styles.badgeBg}`}>
                    {isPreview ? "Ответ принят" : "Демо ответа «Да!»"}
                  </p>

                  <h2 className="mt-2.5 font-display text-[20px] font-normal leading-[1.15] tracking-tight break-words">
                    {isPreview
                      ? formatFinalText(finalTitle || DEFAULT_FINAL_TITLE, displayDate, displayActivity)
                      : "Так сработает кнопка «Да!»"}
                  </h2>

                  <p className={`mt-2 font-sans text-xs leading-relaxed break-words ${styles.mutedText}`}>
                    {isPreview
                      ? formatFinalText(
                          finalDescription || DEFAULT_FINAL_DESCRIPTION,
                          displayDate,
                          displayActivity,
                        )
                      : "Это демо. В реальном приглашении гость выберет дату и вайб, а ты сразу увидишь его ответ."}
                  </p>

                  {/* 2 contrasting rectangular cards */}
                  <div className="mt-4 grid w-full grid-cols-1 gap-2 text-left">
                    <div
                      className={`flex items-center gap-2.5 rounded-lg border px-3 py-2.5 font-sans ${styles.summaryCard}`}
                    >
                      <span className="text-base leading-none select-none" aria-hidden="true">
                        📅
                      </span>
                      <span className="text-xs font-semibold leading-tight">{displayDate}</span>
                    </div>

                    <div
                      className={`flex items-center gap-2.5 rounded-lg border px-3 py-2.5 font-sans ${styles.summaryCard}`}
                    >
                      <span className="text-base leading-none select-none" aria-hidden="true">
                        {parsedDisplayVibe.emoji}
                      </span>
                      <span className="text-xs font-semibold leading-tight">
                        {parsedDisplayVibe.finalLabel}
                      </span>
                    </div>
                  </div>
                </>
              )}

              {!isPreview && (
                <button
                  type="button"
                  data-testid="demo-reset-btn"
                  onClick={resetDemo}
                  className={`mt-5 inline-flex h-10 items-center justify-center gap-2 rounded-full px-4 font-sans text-xs font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98] ${styles.yesBtn}`}
                >
                  <RotateCcw className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                  Сбросить демо
                </button>
              )}
            </motion.div>
          )}

          {activeScreen === "question" && (
            <motion.div
              key="question"
              initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={prefersReducedMotion ? undefined : { opacity: 0 }}
              transition={{ duration: 0.22 }}
              className="relative z-10 flex flex-1 flex-col px-5 pt-2.5 pb-4"
            >
              {/* Invitation card meta */}
              <div className={`flex items-center justify-between border-b pb-2.5 ${styles.metaBorder}`}>
                <span className="inline-flex items-center gap-1.5 font-sans text-xs font-medium">
                  <Calendar className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                  {resolvedDateOptions.length > 0 ? displayDate : "Свободная дата"}
                </span>
                {isPreview && introType !== "none" ? (
                  <button
                    type="button"
                    onClick={() => {
                      setIntroDone(false);
                      setIntroKey((k) => k + 1);
                    }}
                    className={`inline-flex items-center gap-1 rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${styles.badgeBg}`}
                  >
                    <RotateCcw className="h-2.5 w-2.5" aria-hidden="true" />
                    интро
                  </button>
                ) : (
                  <span className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-medium ${styles.badgeBg}`}>
                    {isPreview ? "превью" : "живое демо"}
                  </span>
                )}
              </div>

              {/* Sticker badge */}
              {stickerUrl && (
                <div className="mt-3 flex justify-center sm:mt-3.5">
                  <StickerBadge
                    src={stickerUrl}
                    reaction={stickerReaction}
                    size="sm"
                  />
                </div>
              )}

              {/* Question */}
              <div className="mt-3 text-center sm:mt-3.5">
                <h2
                  data-testid="phone-question"
                  className="font-display text-[19px] font-normal leading-[1.2] tracking-tight break-words sm:text-[21px]"
                >
                  {question.trim() || "Напиши свой вопрос..."}
                </h2>
                {!isPreview && (
                  <p className={`mt-1.5 font-sans text-[12px] leading-relaxed text-balance ${styles.mutedText}`}>
                    Попробуй нажать «Нет» — кнопка{"\u00A0"}будет{"\u00A0"}убегать.
                  </p>
                )}
              </div>

              {/* Interactive playfield */}
              <div
                ref={playfieldRef}
                data-testid="demo-playfield"
                className={`relative mt-4 flex-1 min-h-[220px] overflow-hidden rounded-2xl border p-3 sm:min-h-[240px] sm:p-3.5 ${styles.playfield}`}
              >
                {extraYesCount > 0 &&
                  MULTIPLY_POSITIONS.slice(0, extraYesCount).map((p, idx) => (
                    <motion.button
                      key={`extra-yes-${idx}`}
                      type="button"
                      initial={prefersReducedMotion ? false : { scale: 0, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ type: "spring", stiffness: 420, damping: 22 }}
                      onClick={handleAccept}
                      style={{ left: p.left, top: p.top }}
                      className={`absolute z-10 inline-flex h-9 items-center justify-center rounded-full px-3.5 font-sans text-xs font-semibold shadow-sm ${styles.yesBtn}`}
                    >
                      {resolvedYesLabel}
                    </motion.button>
                  ))}

                <div className="flex items-center justify-center gap-2.5 pt-2">
                  <button
                    ref={yesBtnRef}
                    type="button"
                    data-testid="demo-yes-btn"
                    onClick={handleAccept}
                    className={`relative z-10 inline-flex h-11 items-center justify-center gap-1.5 rounded-full px-5 font-sans text-sm font-semibold transition-[transform,box-shadow] duration-150 hover:scale-[1.03] active:scale-[0.97] ${styles.yesBtn}`}
                  >
                    {resolvedYesLabel}
                  </button>

                  {isPositioned && !isNoGone && (
                    <span
                      ref={noPlaceholderRef}
                      aria-hidden="true"
                      className="invisible pointer-events-none inline-flex h-11 min-w-[76px] max-w-[calc(100%-24px)] items-center justify-center whitespace-nowrap rounded-full border px-4 font-sans text-sm font-medium select-none"
                    >
                      {customNoLabel.trim() || "Нет"}
                    </span>
                  )}

                  {!isNoGone && (
                    <motion.button
                      ref={noBtnRef}
                      type="button"
                      data-testid="demo-no-btn"
                      initial={false}
                      animate={{
                        x: pos.x,
                        y: pos.y,
                        scale: shrinkScale,
                        opacity: shrinkScale <= 0.1 ? 0 : 1,
                      }}
                      transition={
                        prefersReducedMotion
                          ? { duration: 0 }
                          : isEscaped
                            ? { type: "spring", stiffness: 260, damping: 20 }
                            : {
                                x: { duration: 0 },
                                y: { duration: 0 },
                                scale: { type: "spring", stiffness: 260, damping: 20 },
                                opacity: { duration: 0.15 },
                              }
                      }
                      onPointerEnter={handleNoPointerEnter}
                      onPointerDown={handleNoPointerDown}
                      onClick={handleNoClick}
                      style={
                        isPositioned
                          ? { position: "absolute", left: 0, top: 0 }
                          : undefined
                      }
                      className={`relative z-20 inline-flex h-11 min-w-[76px] max-w-[calc(100%-24px)] items-center justify-center whitespace-nowrap rounded-full border px-4 font-sans text-sm font-medium transition-colors select-none ${styles.noBtn}`}
                    >
                      {resolvedNoLabel}
                    </motion.button>
                  )}
                </div>

                <div
                  aria-live="polite"
                  className={`pointer-events-none absolute inset-x-3 bottom-3 flex items-center justify-center gap-1.5 font-mono text-[11px] tabular-nums ${styles.mutedText}`}
                >
                  <span>Попыток «Нет»:</span>
                  <span data-testid="demo-no-count" className="font-semibold">
                    {noAttempts}
                  </span>
                </div>
              </div>

              {!isPreview && (
                <div className="mt-2.5 flex justify-center pb-1" aria-hidden="true">
                  <div className="h-1 w-24 rounded-full bg-current opacity-20" />
                </div>
              )}
            </motion.div>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
