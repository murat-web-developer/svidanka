"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import { Calendar, Check, Copy, Heart, Plus, Send, Sparkles, X } from "lucide-react";
import {
  DEFAULT_CONFIRM_TEXT,
  DEFAULT_CONFIRM_YES_LABEL,
  DEFAULT_FINAL_DESCRIPTION,
  DEFAULT_FINAL_TITLE,
  formatFinalText,
  type IntroType,
  type InvitationTheme,
  type NoBehavior,
  parseVibeOption,
  TEASE_PHRASES,
  THEME_STYLES,
} from "@/lib/invitation";
import { DateCalendarPicker } from "@/components/DateCalendarPicker";
import { StickerBadge, type StickerReaction } from "@/components/StickerBadge";
import { IntroStage } from "@/components/IntroStage";

interface GuestInvitationProps {
  slug: string;
  question: string;
  introType: IntroType;
  yesLabel: string;
  noLabel: string;
  confirmText: string | null;
  confirmYesLabel?: string;
  confirmStickerUrl?: string | null;
  dateStickerUrl?: string | null;
  activityStickerUrl?: string | null;
  theme: InvitationTheme;
  noBehavior: NoBehavior;
  stickerUrl: string | null;
  dateOptions: string[];
  activityOptions: string[];
  finalTitle: string;
  finalDescription: string;
  initialStatus: string;
  initialChosenDate: string | null;
  initialChosenActivity: string | null;
}

const MULTIPLY_POSITIONS = [
  { left: "8%", top: "14%" },
  { left: "66%", top: "16%" },
  { left: "12%", top: "68%" },
  { left: "64%", top: "66%" },
  { left: "38%", top: "8%" },
  { left: "38%", top: "74%" },
];

const PARTICLES = [
  { id: "g1", left: "10%", top: "14%", size: 16, duration: 5.4, delay: 0, symbol: "♡" },
  { id: "g2", left: "86%", top: "18%", size: 14, duration: 6.2, delay: 0.7, symbol: "✦" },
  { id: "g3", left: "14%", top: "74%", size: 18, duration: 5.8, delay: 1.2, symbol: "❀" },
  { id: "g4", left: "84%", top: "70%", size: 15, duration: 5.0, delay: 0.4, symbol: "♡" },
  { id: "g5", left: "50%", top: "8%", size: 12, duration: 6.6, delay: 1.6, symbol: "✦" },
];

type Step = "intro" | "question" | "confirm" | "date" | "activity" | "accepted";

export function GuestInvitation({
  slug,
  question,
  introType,
  yesLabel,
  noLabel: customNoLabel,
  confirmText,
  confirmYesLabel = DEFAULT_CONFIRM_YES_LABEL,
  confirmStickerUrl,
  dateStickerUrl,
  activityStickerUrl,
  theme,
  noBehavior,
  stickerUrl,
  dateOptions,
  activityOptions,
  finalTitle,
  finalDescription,
  initialStatus,
  initialChosenDate,
  initialChosenActivity,
}: GuestInvitationProps) {
  const prefersReducedMotion = useReducedMotion();
  const styles = THEME_STYLES[theme] ?? THEME_STYLES.classic;

  const playfieldRef = useRef<HTMLDivElement>(null);
  const yesBtnRef = useRef<HTMLButtonElement>(null);
  const noBtnRef = useRef<HTMLButtonElement>(null);
  const noPlaceholderRef = useRef<HTMLSpanElement>(null);
  const reactionTimerRef = useRef<number | null>(null);
  const lastAttemptAtRef = useRef<number>(0);

  const isLockedAccepted = initialStatus === "accepted";
  const [step, setStep] = useState<Step>(
    isLockedAccepted
      ? "accepted"
      : introType !== "none"
        ? "intro"
        : "question",
  );
  const activeStep: Step = isLockedAccepted ? "accepted" : step;
  const [justAccepted, setJustAccepted] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [isPositioned, setIsPositioned] = useState(false);
  const [isEscaped, setIsEscaped] = useState(false);
  const [noAttempts, setNoAttempts] = useState(0);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [stickerReaction, setStickerReaction] = useState<StickerReaction>("idle");
  const [chosenDate, setChosenDate] = useState<string | null>(
    initialChosenDate ?? dateOptions[0] ?? null,
  );
  const [customDate, setCustomDate] = useState<string | null>(null);
  const [calendarOpen, setCalendarOpen] = useState(dateOptions.length === 0);
  const [chosenActivity, setChosenActivity] = useState<string | null>(
    initialChosenActivity ?? activityOptions[0] ?? null,
  );
  const [dismissedVibes, setDismissedVibes] = useState<string[]>([]);
  const [customVibeOpen, setCustomVibeOpen] = useState(false);
  const [customVibeInput, setCustomVibeInput] = useState("");
  const [customVibeValue, setCustomVibeValue] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const vibeTiles = activityOptions.slice(0, 4);
  const visibleVibeTiles = vibeTiles.filter((a) => !dismissedVibes.includes(a));

  const handleDismissVibe = (vibe: string) => {
    const nextDismissed = [...dismissedVibes, vibe];
    setDismissedVibes(nextDismissed);
    if (chosenActivity === vibe) {
      const remaining = vibeTiles.filter((a) => !nextDismissed.includes(a));
      setChosenActivity(remaining[0] ?? null);
    }
  };

  const handleConfirmCustomVibe = () => {
    const trimmed = customVibeInput.trim().slice(0, 40);
    if (!trimmed) return;
    setCustomVibeValue(trimmed);
    setChosenActivity(trimmed);
    setCustomVibeOpen(false);
  };

  const fireConfetti = useCallback(() => {
    if (prefersReducedMotion) return;
    confetti({
      particleCount: 85,
      spread: 74,
      origin: { y: 0.6 },
      colors: styles.confettiColors,
    });
  }, [prefersReducedMotion, styles.confettiColors]);

  const triggerSurprised = useCallback(() => {
    if (reactionTimerRef.current) {
      window.clearTimeout(reactionTimerRef.current);
    }
    setStickerReaction("surprised");
    reactionTimerRef.current = window.setTimeout(() => {
      setStickerReaction("idle");
    }, 520);
  }, []);

  const canCountAttempt = useCallback(() => {
    const now = Date.now();
    if (now - lastAttemptAtRef.current < 350) return false;
    lastAttemptAtRef.current = now;
    return true;
  }, []);

  const recordNoAttempt = useCallback(() => {
    if (!canCountAttempt()) return false;
    setNoAttempts((prev) => prev + 1);
    triggerSurprised();
    fetch(`/api/invitations/${encodeURIComponent(slug)}/no-attempt`, {
      method: "POST",
      keepalive: true,
    }).catch(() => {});
    return true;
  }, [canCountAttempt, slug, triggerSurprised]);

  const moveNoButton = useCallback(() => {
    const field = playfieldRef.current;
    const btn = noBtnRef.current;
    if (!field || !btn) return;
    if (!recordNoAttempt()) return;

    const pad = 12;
    const fieldW = field.clientWidth;
    const fieldH = field.clientHeight;
    const btnW = btn.offsetWidth;
    const btnH = btn.offsetHeight;

    const maxX = Math.max(pad, fieldW - btnW - pad);
    const maxY = Math.max(pad, fieldH - btnH - pad);

    const yesEl = yesBtnRef.current;
    let yesBox: { left: number; top: number; right: number; bottom: number } | null = null;
    if (yesEl) {
      const fRect = field.getBoundingClientRect();
      const yRect = yesEl.getBoundingClientRect();
      yesBox = {
        left: yRect.left - fRect.left - 10,
        top: yRect.top - fRect.top - 10,
        right: yRect.right - fRect.left + 10,
        bottom: yRect.bottom - fRect.top + 10,
      };
    }

    let bestX = pad;
    let bestY = pad;
    let bestScore = -Infinity;

    for (let i = 0; i < 40; i++) {
      const candidateX = pad + Math.random() * Math.max(0, maxX - pad);
      const candidateY = pad + Math.random() * Math.max(0, maxY - pad);
      const overlapsYes =
        yesBox !== null &&
        candidateX < yesBox.right &&
        candidateX + btnW > yesBox.left &&
        candidateY < yesBox.bottom &&
        candidateY + btnH > yesBox.top;

      const distFromPrev = Math.hypot(candidateX - pos.x, candidateY - pos.y);
      const score = (overlapsYes ? -10000 : 0) + distFromPrev;

      if (score > bestScore) {
        bestScore = score;
        bestX = candidateX;
        bestY = candidateY;
      }

      if (!overlapsYes && (!isEscaped || distFromPrev > 64)) {
        break;
      }
    }

    const clampedX = Math.min(maxX, Math.max(pad, Math.round(bestX)));
    const clampedY = Math.min(maxY, Math.max(pad, Math.round(bestY)));

    setIsEscaped(true);
    setPos({ x: clampedX, y: clampedY });
  }, [isEscaped, pos.x, pos.y, recordNoAttempt]);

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
        recordNoAttempt();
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
    recordNoAttempt();
  };

  const submitAccept = async (dateVal: string | null, activityVal: string | null) => {
    setSubmitting(true);
    setError(null);
    try {
      const res = await fetch(`/api/invitations/${encodeURIComponent(slug)}/accept`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          chosenDate: dateVal,
          chosenActivity: activityVal,
        }),
      });
      if (!res.ok) {
        throw new Error("Не удалось сохранить ответ");
      }
      setJustAccepted(true);
      setStep("accepted");
    } catch {
      setError("Что-то пошло не так. Попробуй нажать ещё раз.");
    } finally {
      setSubmitting(false);
    }
  };

  const proceedAfterYes = () => {
    setStep("date");
  };

  const handleDateNext = () => {
    if (vibeTiles.length > 0) {
      setStep("activity");
    } else {
      fireConfetti();
      void submitAccept(chosenDate, null);
    }
  };

  const handleYesClick = () => {
    setStickerReaction("happy");
    fireConfetti();
    if (confirmText && confirmText.trim().length > 0) {
      setStep("confirm");
    } else {
      proceedAfterYes();
    }
  };

  const handleConfirmYesClick = () => {
    fireConfetti();
    proceedAfterYes();
  };

  const handleConfirmDetails = () => {
    fireConfetti();
    void submitAccept(chosenDate, chosenActivity);
  };

  const resolvedYesLabel = yesLabel.trim() || "Да!";
  const noLabel = isRunawayMode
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
    const maxY = Math.max(pad, field.clientHeight - btn.offsetHeight - pad);
    if (pos.x > maxX || pos.y > maxY || pos.x < pad || pos.y < pad) {
      setPos({
        x: Math.min(maxX, Math.max(pad, pos.x)),
        y: Math.min(maxY, Math.max(pad, pos.y)),
      });
    }
  }, [isEscaped, noLabel, pos.x, pos.y]);

  const shrinkScale = noBehavior === "shrink" ? Math.max(0, 1 - noAttempts * 0.2) : 1;
  const isNoGone = noBehavior === "shrink" && noAttempts >= 5;
  const extraYesCount =
    noBehavior === "multiply" ? Math.min(MULTIPLY_POSITIONS.length, noAttempts) : 0;

  useLayoutEffect(() => {
    if (activeStep !== "question" || isNoGone || isEscaped) return;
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
  }, [activeStep, isNoGone, isEscaped, isPositioned, customNoLabel]);

  const handleCopyInviteLink = async () => {
    try {
      const url = typeof window !== "undefined" ? window.location.href : "";
      if (!url) return;
      await navigator.clipboard.writeText(url);
      setCopiedLink(true);
      window.setTimeout(() => setCopiedLink(false), 2000);
    } catch {
      // Ignore clipboard error if blocked
    }
  };

  const shareUrl =
    typeof window !== "undefined"
      ? window.location.href
      : `https://svidanka.app/i/${encodeURIComponent(slug)}`;
  const telegramShareHref = `https://t.me/share/url?url=${encodeURIComponent(shareUrl)}&text=${encodeURIComponent("Встреча подтверждена!")}`;

  const chosenVibeParsed = chosenActivity ? parseVibeOption(chosenActivity) : null;

  return (
    <div
      className={`relative flex min-h-dvh w-full flex-col items-center justify-between overflow-hidden px-4 py-6 sm:px-6 sm:py-8 ${styles.text}`}
      style={{ background: styles.background }}
    >
      {/* Floating ambient particles */}
      <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
        {PARTICLES.map((p) => (
          <motion.span
            key={p.id}
            className={`absolute select-none ${styles.particle}`}
            style={{ left: p.left, top: p.top, fontSize: p.size }}
            animate={
              prefersReducedMotion
                ? undefined
                : { y: [0, -10, 0], opacity: [0.35, 0.7, 0.35] }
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

      {/* Main centered stage */}
      <main className="relative z-10 my-auto flex w-full max-w-xl flex-col items-center text-center">
        {activeStep === "intro" && introType !== "none" && (
          <IntroStage
            introType={introType}
            theme={theme}
            onComplete={() => setStep("question")}
          />
        )}

        {activeStep === "question" && (
          <motion.div
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.35 }}
            className="flex w-full flex-col items-center"
          >
            <div
              className={`mb-2.5 inline-flex items-center gap-1.5 rounded-full px-3.5 py-1 font-sans text-xs font-medium sm:mb-4 ${styles.badgeBg}`}
            >
              <Heart className="h-3.5 w-3.5 fill-current" aria-hidden="true" />
              <span>Приглашение</span>
            </div>

            {stickerUrl && (
              <div className="mb-2.5 flex justify-center sm:mb-3.5">
                <StickerBadge
                  src={stickerUrl}
                  reaction={stickerReaction}
                  size="lg"
                />
              </div>
            )}

            <h1 className="px-1 font-serif text-[26px] font-semibold leading-[1.18] tracking-tight text-balance sm:text-4xl lg:text-5xl">
              {question}
            </h1>

            <div
              ref={playfieldRef}
              data-testid="guest-playfield"
              className={`relative mt-5 flex min-h-[260px] w-full items-center justify-center overflow-hidden rounded-3xl border p-5 sm:mt-6 sm:min-h-[300px] sm:p-6 ${styles.playfield}`}
            >
              {Array.from({ length: extraYesCount }).map((_, idx) => (
                <button
                  key={`extra-yes-${idx}`}
                  type="button"
                  disabled={submitting}
                  onClick={handleYesClick}
                  style={MULTIPLY_POSITIONS[idx]}
                  className={`absolute z-10 min-h-[40px] rounded-full px-5 py-2 font-sans text-sm font-semibold transition-transform hover:scale-105 ${styles.yesBtn}`}
                >
                  {resolvedYesLabel}
                </button>
              ))}

              <div className="flex flex-wrap items-center justify-center gap-4">
                <button
                  ref={yesBtnRef}
                  type="button"
                  data-testid="guest-yes-btn"
                  disabled={submitting}
                  onClick={handleYesClick}
                  className={`relative z-10 min-h-[54px] rounded-full px-9 py-3.5 font-sans text-lg font-semibold transition-transform hover:scale-[1.03] active:scale-[0.97] disabled:opacity-60 ${styles.yesBtn}`}
                >
                  {resolvedYesLabel}
                </button>

                {isPositioned && !isNoGone && (
                  <span
                    ref={noPlaceholderRef}
                    aria-hidden="true"
                    className="invisible pointer-events-none min-h-[54px] max-w-[calc(100%-24px)] rounded-full border px-8 py-3.5 text-center font-sans text-lg font-medium leading-tight select-none"
                  >
                    {customNoLabel.trim() || "Нет"}
                  </span>
                )}

                {!isNoGone && (
                  <motion.button
                    ref={noBtnRef}
                    type="button"
                    data-testid="guest-no-btn"
                    onPointerEnter={handleNoPointerEnter}
                    onPointerDown={handleNoPointerDown}
                    onClick={handleNoClick}
                    aria-hidden={isNoGone}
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
                    style={
                      isPositioned
                        ? {
                            position: "absolute",
                            left: 0,
                            top: 0,
                          }
                        : undefined
                    }
                    className={`relative z-20 min-h-[54px] max-w-[calc(100%-24px)] rounded-full border px-8 py-3.5 text-center font-sans text-lg font-medium leading-tight transition-colors select-none ${styles.noBtn}`}
                  >
                    {noLabel}
                  </motion.button>
                )}
              </div>
            </div>

            {error && (
              <p role="alert" className="mt-4 font-sans text-sm opacity-90">
                {error}
              </p>
            )}
          </motion.div>
        )}

        {activeStep === "confirm" && (
          <motion.div
            data-testid="guest-confirm-screen"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 12 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`w-full rounded-3xl border p-6 text-center sm:p-8 ${styles.playfield}`}
          >
            {(confirmStickerUrl !== undefined ? confirmStickerUrl : stickerUrl) && (
              <div className="mb-3 flex justify-center sm:mb-4">
                <StickerBadge
                  src={confirmStickerUrl !== undefined ? confirmStickerUrl : stickerUrl}
                  reaction="happy"
                  size="sm"
                />
              </div>
            )}

            <p className="font-serif text-[22px] font-semibold leading-snug sm:text-3xl">
              {confirmText?.trim() || DEFAULT_CONFIRM_TEXT}
            </p>

            {error && (
              <p role="alert" className="mt-3 font-sans text-sm opacity-90 sm:mt-4">
                {error}
              </p>
            )}

            <button
              type="button"
              data-testid="guest-confirm-yes-btn"
              disabled={submitting}
              onClick={handleConfirmYesClick}
              className={`mt-6 inline-flex min-h-[48px] w-full items-center justify-center rounded-full px-8 py-3 font-sans text-base font-semibold transition-transform hover:scale-[1.02] active:scale-[0.98] disabled:opacity-60 ${styles.yesBtn}`}
            >
              {submitting ? "Сохраняем..." : confirmYesLabel.trim() || DEFAULT_CONFIRM_YES_LABEL}
            </button>
          </motion.div>
        )}

        {activeStep === "date" && (
          <motion.div
            key="date"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`w-full rounded-3xl border p-6 text-left sm:p-8 ${styles.playfield}`}
          >
            <div className="text-center">
              {(dateStickerUrl !== undefined ? dateStickerUrl : "/stickers/yes.gif") ? (
                <div className="mb-2.5 flex justify-center sm:mb-3">
                  <StickerBadge
                    src={dateStickerUrl !== undefined ? dateStickerUrl : "/stickers/yes.gif"}
                    reaction="happy"
                    size="sm"
                  />
                </div>
              ) : (
                <div
                  className={`mx-auto mb-2.5 inline-flex h-10 w-10 items-center justify-center rounded-2xl border sm:mb-3 ${styles.stickerBg}`}
                >
                  <Calendar className="h-4 w-4 text-[#F25C4D]" aria-hidden="true" />
                </div>
              )}
              <h1 className="font-serif text-[22px] font-semibold sm:text-3xl">
                Когда встретимся?
              </h1>
            </div>

            <div className="mt-4 sm:mt-6">
              <div className="flex flex-wrap justify-center gap-2">
                {dateOptions.map((d) => {
                  const active = chosenDate === d && !calendarOpen;
                  return (
                    <button
                      key={d}
                      type="button"
                      data-testid={`date-chip-${d}`}
                      onClick={() => {
                        setChosenDate(d);
                        setCalendarOpen(false);
                      }}
                      className={`min-h-[44px] rounded-2xl border px-4 py-2 font-sans text-sm transition-colors ${
                        active ? styles.chipActive : styles.chipIdle
                      }`}
                    >
                      {d}
                    </button>
                  );
                })}

                <button
                  type="button"
                  data-testid="guest-custom-date-slot"
                  onClick={() => {
                    if (customDate && !calendarOpen) {
                      setChosenDate(customDate);
                    }
                    setCalendarOpen((prev) => !prev);
                  }}
                  className={`inline-flex min-h-[44px] items-center gap-1.5 rounded-2xl border px-4 py-2 font-sans text-sm transition-colors ${
                    customDate && chosenDate === customDate && !calendarOpen
                      ? styles.chipActive
                      : calendarOpen
                        ? `${styles.chipActive} border-dashed`
                        : `${styles.chipIdle} border-dashed`
                  }`}
                >
                  <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                  <span>{customDate ?? "Своя дата"}</span>
                </button>
              </div>

              {calendarOpen && (
                <div className="mt-3">
                  <DateCalendarPicker
                    variant="guest"
                    confirmLabel={(slot) => `Выбрать ${slot}`}
                    onLiveChange={(slot) => {
                      setCustomDate(slot);
                      setChosenDate(slot);
                    }}
                    onConfirm={(slot) => {
                      setCustomDate(slot);
                      setChosenDate(slot);
                      setCalendarOpen(false);
                    }}
                  />
                </div>
              )}
            </div>

            {error && (
              <p role="alert" className="mt-4 text-center font-sans text-sm opacity-90">
                {error}
              </p>
            )}

            <button
              type="button"
              data-testid="guest-date-next-btn"
              disabled={submitting}
              onClick={handleDateNext}
              className={`mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-6 py-3 font-sans text-base font-semibold transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 sm:mt-7 ${styles.yesBtn}`}
            >
              <span>{vibeTiles.length > 0 ? "Дальше" : submitting ? "Сохраняем..." : "Подтвердить"}</span>
            </button>
          </motion.div>
        )}

        {activeStep === "activity" && (
          <motion.div
            key="activity"
            initial={prefersReducedMotion ? false : { opacity: 0, y: 14 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
            className={`w-full rounded-3xl border p-6 text-left sm:p-8 ${styles.playfield}`}
          >
            <div className="text-center">
              {(activityStickerUrl !== undefined ? activityStickerUrl : "/stickers/chill.gif") ? (
                <div className="mb-2.5 flex justify-center sm:mb-3">
                  <StickerBadge
                    src={activityStickerUrl !== undefined ? activityStickerUrl : "/stickers/chill.gif"}
                    reaction="happy"
                    size="sm"
                  />
                </div>
              ) : (
                <div
                  className={`mx-auto mb-2.5 inline-flex h-10 w-10 items-center justify-center rounded-2xl border sm:mb-3 ${styles.stickerBg}`}
                >
                  <Sparkles className="h-4 w-4 text-[#F25C4D]" aria-hidden="true" />
                </div>
              )}
              <h1 className="font-serif text-[22px] font-semibold sm:text-3xl">
                Что по вайбу?
              </h1>
            </div>

            <div className="mt-4 sm:mt-6">
              {/* 2x2 Vibe tiles with dismiss + custom fallback */}
              {vibeTiles.length > 0 && (
                <div>

                  {visibleVibeTiles.length > 0 ? (
                    <div className="grid grid-cols-2 gap-3">
                      <AnimatePresence mode="popLayout">
                        {visibleVibeTiles.map((a) => {
                          const active = chosenActivity === a;
                          const { emoji, label } = parseVibeOption(a);
                          return (
                            <motion.div
                              key={a}
                              layout={!prefersReducedMotion}
                              initial={false}
                              exit={
                                prefersReducedMotion
                                  ? { opacity: 0 }
                                  : { opacity: 0, scale: 0.85 }
                              }
                              transition={{ duration: 0.18 }}
                              className="relative"
                            >
                              <button
                                type="button"
                                data-testid={`activity-chip-${a}`}
                                onClick={() => setChosenActivity(a)}
                                className={`flex h-full min-h-[82px] w-full flex-col items-center justify-center gap-1.5 rounded-2xl border p-3 pt-4 text-center transition-colors sm:min-h-[96px] sm:gap-2 sm:p-3.5 sm:pt-5 ${
                                  active ? styles.chipActive : styles.chipIdle
                                }`}
                              >
                                <span className="text-3xl leading-none select-none" aria-hidden="true">
                                  {emoji}
                                </span>
                                <span className="font-sans text-xs leading-tight break-words sm:text-sm">
                                  {label}
                                </span>
                              </button>
                              <button
                                type="button"
                                data-testid={`dismiss-vibe-${a}`}
                                onClick={() => handleDismissVibe(a)}
                                aria-label={`Убрать вариант ${label}`}
                                className={`absolute top-1.5 right-1.5 z-10 inline-flex h-6 w-6 items-center justify-center rounded-full transition-colors ${
                                  active
                                    ? "bg-black/10 text-current hover:bg-black/20"
                                    : "bg-black/10 text-current opacity-75 hover:opacity-100"
                                }`}
                              >
                                <X className="h-3.5 w-3.5" strokeWidth={2} aria-hidden="true" />
                              </button>
                            </motion.div>
                          );
                        })}
                      </AnimatePresence>
                    </div>
                  ) : (
                    <motion.div
                      initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ duration: 0.2 }}
                    >
                      {customVibeOpen ? (
                        <div className={`rounded-2xl border p-3.5 ${styles.playfield}`}>
                          <label htmlFor="guest-custom-vibe-input" className="sr-only">
                            Свой вариант занятия
                          </label>
                          <div className="flex flex-col gap-2 sm:flex-row">
                            <input
                              id="guest-custom-vibe-input"
                              data-testid="guest-custom-vibe-input"
                              type="text"
                              maxLength={40}
                              autoComplete="off"
                              value={customVibeInput}
                              onChange={(e) => setCustomVibeInput(e.target.value)}
                              onKeyDown={(e) => {
                                if (e.key === "Enter") {
                                  e.preventDefault();
                                  handleConfirmCustomVibe();
                                }
                              }}
                              placeholder="Например: Сходим в планетарий…"
                              className={`min-h-[42px] flex-1 rounded-lg border px-3.5 py-2 font-sans text-sm focus:outline-none ${
                                theme === "soft-pink"
                                  ? "border-[#FDA4AF] bg-white text-[#4C0519] placeholder:text-[#881337]/50"
                                  : "border-white/25 bg-white/15 text-white placeholder:text-white/60"
                              }`}
                            />
                            <button
                              type="button"
                              data-testid="guest-custom-vibe-done-btn"
                              disabled={!customVibeInput.trim()}
                              onClick={handleConfirmCustomVibe}
                              className={`inline-flex min-h-[42px] shrink-0 items-center justify-center rounded-lg px-5 py-2 font-sans text-sm font-semibold transition-opacity disabled:opacity-50 ${styles.yesBtn}`}
                            >
                              Готово
                            </button>
                          </div>
                        </div>
                      ) : customVibeValue ? (
                        <button
                          type="button"
                          data-testid="guest-custom-vibe-selected"
                          onClick={() => {
                            setCustomVibeInput(customVibeValue);
                            setCustomVibeOpen(true);
                          }}
                          className={`flex min-h-[72px] w-full items-center justify-between gap-3 rounded-2xl border px-4 py-3 text-left transition-colors ${styles.chipActive}`}
                        >
                          <span className="flex min-w-0 items-center gap-2.5">
                            <span className="text-xl leading-none select-none" aria-hidden="true">
                              ✨
                            </span>
                            <span className="truncate font-sans text-sm font-semibold">
                              {customVibeValue}
                            </span>
                          </span>
                          <span className="shrink-0 font-sans text-xs opacity-75">
                            Изменить
                          </span>
                        </button>
                      ) : (
                        <button
                          type="button"
                          data-testid="guest-custom-vibe-add-btn"
                          onClick={() => setCustomVibeOpen(true)}
                          className={`flex min-h-[64px] w-full items-center justify-center gap-2 rounded-2xl border border-dashed px-4 py-3 font-sans text-sm font-medium transition-colors ${styles.chipIdle}`}
                        >
                          <Plus className="h-4 w-4" aria-hidden="true" />
                          <span>Предложить свой вариант</span>
                        </button>
                      )}
                    </motion.div>
                  )}
                </div>
              )}
            </div>

            {error && (
              <p role="alert" className="mt-4 text-center font-sans text-sm opacity-90">
                {error}
              </p>
            )}

            <button
              type="button"
              data-testid="confirm-details-btn"
              disabled={submitting}
              onClick={handleConfirmDetails}
              className={`mt-5 inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full px-6 py-3 font-sans text-base font-semibold transition-transform hover:scale-[1.01] active:scale-[0.99] disabled:opacity-60 sm:mt-7 ${styles.yesBtn}`}
            >
              <Check className="h-4 w-4" aria-hidden="true" />
              <span>{submitting ? "Сохраняем..." : "Подтвердить"}</span>
            </button>

            <button
              type="button"
              disabled={submitting}
              onClick={() => setStep("date")}
              className={`mt-2 inline-flex w-full items-center justify-center py-1 font-sans text-xs font-medium transition-opacity hover:opacity-80 sm:mt-2.5 sm:py-1.5 ${styles.mutedText}`}
            >
              Назад к выбору даты
            </button>
          </motion.div>
        )}

        {activeStep === "accepted" && (
          <motion.div
            data-testid="guest-accepted-screen"
            initial={prefersReducedMotion ? false : { opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.35 }}
            className={`w-full rounded-3xl border p-6 text-center sm:p-8 ${styles.playfield}`}
          >
            {stickerUrl ? (
              <div className="mb-2 flex justify-center sm:mb-3">
                <StickerBadge
                  src="/stickers/love.gif"
                  reaction="happy"
                  size="lg"
                />
              </div>
            ) : (
              <div
                className={`mx-auto mb-2.5 inline-flex h-12 w-12 items-center justify-center rounded-2xl border sm:mb-3 ${styles.stickerBg}`}
              >
                <Heart className="h-6 w-6 fill-[#F25C4D] text-[#F25C4D]" aria-hidden="true" />
              </div>
            )}

            <h1 className="font-serif text-[24px] font-semibold leading-tight sm:text-4xl">
              {formatFinalText(finalTitle || DEFAULT_FINAL_TITLE, chosenDate, chosenActivity)}
            </h1>

            <p className={`mt-1.5 font-sans text-xs leading-relaxed sm:mt-2.5 sm:text-base ${styles.mutedText}`}>
              {formatFinalText(
                finalDescription || DEFAULT_FINAL_DESCRIPTION,
                chosenDate,
                chosenActivity,
              )}
            </p>

            {/* 2 contrasting rectangular cards at the bottom */}
            {(chosenDate || chosenVibeParsed) && (
              <div className="mt-4 grid grid-cols-1 gap-2 text-left sm:mt-6 sm:gap-2.5">
                {chosenDate && (
                  <div
                    data-testid="final-card-date"
                    className={`flex items-center gap-3 rounded-2xl border px-4 py-2.5 font-sans sm:py-3.5 ${styles.summaryCard}`}
                  >
                    <span className="text-lg leading-none select-none sm:text-xl" aria-hidden="true">
                      📅
                    </span>
                    <span className="text-sm font-semibold leading-snug sm:text-base">
                      {chosenDate}
                    </span>
                  </div>
                )}

                {chosenVibeParsed && (
                  <div
                    data-testid="final-card-vibe"
                    className={`flex items-center gap-3 rounded-2xl border px-4 py-2.5 font-sans sm:py-3.5 ${styles.summaryCard}`}
                  >
                    <span className="text-lg leading-none select-none sm:text-xl" aria-hidden="true">
                      {chosenVibeParsed.emoji}
                    </span>
                    <span className="text-sm font-semibold leading-snug sm:text-base">
                      {chosenVibeParsed.finalLabel}
                    </span>
                  </div>
                )}
              </div>
            )}

            {justAccepted && (
              <div
                data-testid="save-reminder-banner"
                className={`mt-3.5 rounded-2xl border p-3.5 text-left backdrop-blur-md sm:mt-5 sm:p-4 ${
                  theme === "soft-pink"
                    ? "border-[#FDA4AF]/70 bg-white/55 text-[#4C0519]"
                    : "border-white/25 bg-white/15 text-white"
                }`}
              >
                <p className="font-sans text-sm font-semibold">
                  Сохрани, а то забудешь 📌
                </p>
                <p
                  className={`mt-1 font-sans text-xs leading-relaxed ${
                    theme === "soft-pink" ? "text-[#881337]/85" : "text-white/85"
                  }`}
                >
                  Закинь ссылку в Заметки или Избранное, чтобы дата и место всегда были под рукой.
                </p>
                <div className="mt-3 flex flex-wrap gap-2">
                  <button
                    type="button"
                    data-testid="save-copy-link-btn"
                    onClick={handleCopyInviteLink}
                    className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg px-5 py-2 font-sans text-xs font-semibold transition-colors ${
                      theme === "soft-pink"
                        ? "bg-[#4C0519] text-white hover:bg-[#881337]"
                        : "bg-white text-[#4A352E] hover:bg-white/90"
                    }`}
                  >
                    {copiedLink ? (
                      <>
                        <Check className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Скопировано!</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" aria-hidden="true" />
                        <span>Скопировать ссылку</span>
                      </>
                    )}
                  </button>
                  <a
                    href={telegramShareHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    data-testid="save-telegram-btn"
                    className={`inline-flex min-h-[38px] flex-1 items-center justify-center gap-1.5 rounded-lg border px-5 py-2 font-sans text-xs font-semibold transition-colors ${
                      theme === "soft-pink"
                        ? "border-[#FDA4AF] bg-white/80 text-[#4C0519] hover:bg-white"
                        : "border-white/30 bg-white/15 text-white hover:bg-white/25"
                    }`}
                  >
                    <Send className="h-3.5 w-3.5" aria-hidden="true" />
                    <span>Кинуть в Telegram</span>
                  </a>
                </div>
              </div>
            )}
          </motion.div>
        )}
      </main>

      {/* Bottom delicate watermark */}
      <footer className="relative z-10 mt-4 sm:mt-6">
        <Link
          href="/"
          className={`inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 font-sans text-xs opacity-75 backdrop-blur-sm transition-opacity hover:opacity-100 ${styles.metaBorder}`}
        >
          <span>Сделано на Svidanka • Создать своё</span>
        </Link>
      </footer>
    </div>
  );
}
