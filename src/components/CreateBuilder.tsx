"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowLeft, RotateCcw } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { SmartphoneDemo, type PreviewStage } from "@/components/SmartphoneDemo";
import { CreateSuccess } from "@/components/builder/CreateSuccess";
import { StepProgress } from "@/components/builder/StepProgress";
import { Step1Invitation } from "@/components/builder/Step1Invitation";
import { Step2Confirm } from "@/components/builder/Step2Confirm";
import { Step3DateTime } from "@/components/builder/Step3DateTime";
import { Step4Activity } from "@/components/builder/Step4Activity";
import { Step5Final } from "@/components/builder/Step5Final";
import {
  DEFAULT_CONFIRM_TEXT,
  DEFAULT_CONFIRM_YES_LABEL,
  DEFAULT_FINAL_DESCRIPTION,
  DEFAULT_FINAL_TITLE,
  DEFAULT_VIBE_OPTIONS,
  getDefaultDateOptions,
  INVITATION_PRESETS,
  type IntroType,
  type InvitationTheme,
  isSafeStickerUrl,
  type NoBehavior,
} from "@/lib/invitation";
import type { StickerItem } from "@/lib/stickers";

type BuilderStepId = 1 | 2 | 3 | 4 | 5;

interface CreatedResult {
  guestSlug: string;
  adminToken: string;
}

interface CreateBuilderProps {
  stickers: StickerItem[];
}

function pickStickerUrl(stickers: StickerItem[], filename: string, fallback?: string): string {
  return (
    stickers.find((s) => s.id === filename)?.url ??
    (fallback ? stickers.find((s) => s.id === fallback)?.url : undefined) ??
    stickers[0]?.url ??
    ""
  );
}

export function CreateBuilder({ stickers }: CreateBuilderProps) {
  const prefersReducedMotion = useReducedMotion();
  const defaultPreset = INVITATION_PRESETS[0];
  const didInitDatesRef = useRef(false);

  const [currentStep, setCurrentStep] = useState<BuilderStepId>(1);
  const [maxVisitedStep, setMaxVisitedStep] = useState<BuilderStepId>(1);
  const [step1PreviewFocus, setStep1PreviewFocus] = useState<"intro" | "question">("intro");
  const [previewResetSignal, setPreviewResetSignal] = useState(0);

  // Step 1 state
  const [theme, setTheme] = useState<InvitationTheme>("classic");
  const [introType, setIntroType] = useState<IntroType>("fog");
  const [stickerUrl, setStickerUrl] = useState<string>(() => pickStickerUrl(stickers, "hi.gif"));
  const [question, setQuestion] = useState(defaultPreset.question);
  const [yesLabel, setYesLabel] = useState("Да!");
  const [noLabel, setNoLabel] = useState("Нет");
  const [noBehavior, setNoBehavior] = useState<NoBehavior>("runaway");

  // Steps 2-5 state
  const [confirmText, setConfirmText] = useState(DEFAULT_CONFIRM_TEXT);
  const [confirmYesLabel, setConfirmYesLabel] = useState(DEFAULT_CONFIRM_YES_LABEL);
  const [confirmStickerUrl, setConfirmStickerUrl] = useState<string>(() =>
    pickStickerUrl(stickers, "what.gif", "hi.gif"),
  );
  const [dateStickerUrl, setDateStickerUrl] = useState<string>(() =>
    pickStickerUrl(stickers, "yes.gif", "hi.gif"),
  );
  const [activityStickerUrl, setActivityStickerUrl] = useState<string>(() =>
    pickStickerUrl(stickers, "chill.gif", "hi.gif"),
  );
  const [dateOptions, setDateOptions] = useState<string[]>([]);
  const [activityOptions, setActivityOptions] = useState<string[]>([...DEFAULT_VIBE_OPTIONS]);
  const [finalTitle, setFinalTitle] = useState(DEFAULT_FINAL_TITLE);
  const [finalDescription, setFinalDescription] = useState(DEFAULT_FINAL_DESCRIPTION);

  // Initialize relative dates (Today, Tomorrow, Day after tomorrow) on client mount to avoid SSR hydration mismatch
  useEffect(() => {
    if (didInitDatesRef.current) return;
    didInitDatesRef.current = true;
    setDateOptions(getDefaultDateOptions(new Date()));
  }, []);

  const effectiveConfirmText = confirmText.trim() || DEFAULT_CONFIRM_TEXT;
  const effectiveConfirmYesLabel = confirmYesLabel.trim() || DEFAULT_CONFIRM_YES_LABEL;
  const effectiveDateOptions = dateOptions.map((d) => d.trim()).filter(Boolean);
  const effectiveActivityOptions = activityOptions.map((a) => a.trim()).filter(Boolean);

  // Submission state
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<CreatedResult | null>(null);

  const goToStep = (next: BuilderStepId) => {
    setError(null);
    setCurrentStep(next);
    setMaxVisitedStep((prev) => (next > prev ? next : prev));
    if (typeof window !== "undefined") {
      window.scrollTo({
        top: 0,
        behavior: prefersReducedMotion ? "auto" : "smooth",
      });
    }
  };

  const handleIntroChange = (nextIntro: IntroType) => {
    setIntroType(nextIntro);
    if (nextIntro === "none") {
      setStep1PreviewFocus("question");
    } else {
      setStep1PreviewFocus("intro");
      setPreviewResetSignal((s) => s + 1);
    }
  };

  const handleStep1Next = () => {
    if (question.trim().length < 3) {
      setError("Напиши вопрос хотя бы из 3 символов.");
      return;
    }
    const trimmedSticker = stickerUrl.trim();
    if (trimmedSticker && !isSafeStickerUrl(trimmedSticker)) {
      setError("Выбери стикер из локальной коллекции.");
      return;
    }
    goToStep(2);
  };

  const handleStep2Next = () => {
    if (!confirmText.trim()) {
      setError("Напиши текст подтверждения.");
      return;
    }
    if (!confirmYesLabel.trim()) {
      setError("Укажи текст кнопки на экране подтверждения.");
      return;
    }
    const trimmedConfirmSticker = confirmStickerUrl.trim();
    if (trimmedConfirmSticker && !isSafeStickerUrl(trimmedConfirmSticker)) {
      setError("Выбери стикер из локальной коллекции.");
      return;
    }
    goToStep(3);
  };

  const handleStep3Next = () => {
    goToStep(4);
  };

  const handleStep4Next = () => {
    if (effectiveActivityOptions.length === 0) {
      setError("Выбери хотя бы один вариант вайба.");
      return;
    }
    goToStep(5);
  };

  const handleSubmit = async () => {
    setError(null);

    if (question.trim().length < 3) {
      setError("Напиши вопрос хотя бы из 3 символов.");
      goToStep(1);
      return;
    }

    const trimmedSticker = stickerUrl.trim();
    if (trimmedSticker && !isSafeStickerUrl(trimmedSticker)) {
      setError("Выбери стикер из локальной коллекции.");
      goToStep(1);
      return;
    }

    if (!confirmText.trim() || !confirmYesLabel.trim()) {
      setError("Заполни текст подтверждения и надпись на кнопке.");
      goToStep(2);
      return;
    }

    const trimmedConfirmSticker = confirmStickerUrl.trim();
    if (trimmedConfirmSticker && !isSafeStickerUrl(trimmedConfirmSticker)) {
      setError("Выбери стикер из локальной коллекции.");
      goToStep(2);
      return;
    }

    if (effectiveActivityOptions.length === 0) {
      setError("Выбери хотя бы один вариант вайба.");
      goToStep(4);
      return;
    }

    if (!finalTitle.trim() || !finalDescription.trim()) {
      setError("Заполни заголовок и текст финального экрана.");
      goToStep(5);
      return;
    }

    setSubmitting(true);
    try {
      const res = await fetch("/api/invitations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          question: question.trim(),
          introType,
          yesLabel: yesLabel.trim() || "Да!",
          noLabel: noLabel.trim() || "Нет",
          confirmText: effectiveConfirmText,
          confirmYesLabel: effectiveConfirmYesLabel,
          confirmStickerUrl: trimmedConfirmSticker || null,
          dateStickerUrl: dateStickerUrl.trim() || null,
          activityStickerUrl: activityStickerUrl.trim() || null,
          dateOptions: effectiveDateOptions,
          activityOptions: effectiveActivityOptions,
          noBehavior,
          theme,
          stickerUrl: trimmedSticker || null,
          finalTitle: finalTitle.trim(),
          finalDescription: finalDescription.trim(),
        }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data?.error || "Не удалось создать приглашение.");
        return;
      }

      setResult({
        guestSlug: data.guestSlug,
        adminToken: data.adminToken,
      });
      if (typeof window !== "undefined") {
        window.scrollTo({
          top: 0,
          behavior: prefersReducedMotion ? "auto" : "smooth",
        });
      }
    } catch {
      setError("Ошибка сети. Проверь подключение и попробуй снова.");
    } finally {
      setSubmitting(false);
    }
  };

  const handleCreateAnother = () => {
    setResult(null);
    setError(null);
    setCurrentStep(1);
    setMaxVisitedStep(1);
    setStep1PreviewFocus("intro");
    setPreviewResetSignal((s) => s + 1);
  };

  const previewStage: PreviewStage =
    currentStep === 1
      ? introType !== "none" && step1PreviewFocus === "intro"
        ? "intro"
        : "question"
      : currentStep === 2
        ? "confirm"
        : currentStep === 3
          ? "date"
          : currentStep === 4
            ? "activity"
            : "final";

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FAF7F2] text-[#4A352E]">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-[#E7E0D8]/90 bg-[#FAF7F2]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-6xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-sans text-base font-semibold tracking-tight text-[#4A352E]"
          >
            <BrandLogo className="h-7 w-7" />
            <span translate="no">Svidanka</span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-[#85746E] transition-colors hover:text-[#3E2C26]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            На главную
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-6xl px-4 py-6 sm:px-6 lg:px-8 lg:py-8">
        {result ? (
          <CreateSuccess
            guestSlug={result.guestSlug}
            adminToken={result.adminToken}
            question={question}
            onCreateAnother={handleCreateAnother}
          />
        ) : (
          <>
            {/* Top 5-step progress bar */}
            <StepProgress
              currentStep={currentStep}
              maxVisitedStep={maxVisitedStep}
              onSelectStep={goToStep}
            />

            <div className="flex flex-col gap-8 lg:grid lg:grid-cols-[minmax(0,1fr)_348px] lg:items-start">
              {/* Step form: below preview on mobile, left column on desktop */}
              <div className="order-2 lg:order-1">
                {error && (
                  <div
                    role="alert"
                    className="mb-4 rounded-2xl border border-[#F25C4D]/40 bg-[#FFF0EC] px-4 py-3 font-sans text-sm text-[#9F1239]"
                  >
                    {error}
                  </div>
                )}

                <AnimatePresence mode="wait">
                  <motion.div
                    key={currentStep}
                    initial={prefersReducedMotion ? false : { opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={prefersReducedMotion ? undefined : { opacity: 0, y: -6 }}
                    transition={{ duration: 0.18, ease: "easeOut" }}
                  >
                    {currentStep === 1 ? (
                      <Step1Invitation
                        theme={theme}
                        onThemeChange={setTheme}
                        introType={introType}
                        onIntroChange={handleIntroChange}
                        stickerUrl={stickerUrl}
                        onStickerChange={(url) => {
                          setStickerUrl(url);
                          setStep1PreviewFocus("question");
                        }}
                        stickers={stickers}
                        question={question}
                        onQuestionChange={(val) => {
                          setQuestion(val);
                          setStep1PreviewFocus("question");
                        }}
                        yesLabel={yesLabel}
                        onYesLabelChange={(val) => {
                          setYesLabel(val);
                          setStep1PreviewFocus("question");
                        }}
                        noLabel={noLabel}
                        onNoLabelChange={(val) => {
                          setNoLabel(val);
                          setStep1PreviewFocus("question");
                        }}
                        noBehavior={noBehavior}
                        onNoBehaviorChange={(behavior) => {
                          setNoBehavior(behavior);
                          setStep1PreviewFocus("question");
                        }}
                        onNext={handleStep1Next}
                      />
                    ) : currentStep === 2 ? (
                      <Step2Confirm
                        confirmText={confirmText}
                        confirmYesLabel={confirmYesLabel}
                        confirmStickerUrl={confirmStickerUrl}
                        stickers={stickers}
                        onChange={(val) => {
                          setError(null);
                          setConfirmText(val);
                        }}
                        onYesLabelChange={(val) => {
                          setError(null);
                          setConfirmYesLabel(val);
                        }}
                        onStickerChange={(url) => {
                          setError(null);
                          setConfirmStickerUrl(url);
                        }}
                        onBack={() => goToStep(1)}
                        onNext={handleStep2Next}
                      />
                    ) : currentStep === 3 ? (
                      <Step3DateTime
                        dateOptions={dateOptions}
                        dateStickerUrl={dateStickerUrl}
                        stickers={stickers}
                        onChange={(opts) => {
                          setError(null);
                          setDateOptions(opts);
                        }}
                        onStickerChange={(url) => {
                          setError(null);
                          setDateStickerUrl(url);
                        }}
                        onBack={() => goToStep(2)}
                        onNext={handleStep3Next}
                      />
                    ) : currentStep === 4 ? (
                      <Step4Activity
                        activityOptions={activityOptions}
                        activityStickerUrl={activityStickerUrl}
                        stickers={stickers}
                        onChange={(opts) => {
                          setError(null);
                          setActivityOptions(opts);
                        }}
                        onStickerChange={(url) => {
                          setError(null);
                          setActivityStickerUrl(url);
                        }}
                        onBack={() => goToStep(3)}
                        onNext={handleStep4Next}
                      />
                    ) : (
                      <Step5Final
                        finalTitle={finalTitle}
                        finalDescription={finalDescription}
                        submitting={submitting}
                        onTitleChange={(val) => {
                          setError(null);
                          setFinalTitle(val);
                        }}
                        onDescriptionChange={(val) => {
                          setError(null);
                          setFinalDescription(val);
                        }}
                        onBack={() => goToStep(4)}
                        onSubmit={handleSubmit}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Long iPhone preview: right under progress bar on mobile, sticky right column on desktop */}
              <aside className="order-1 lg:order-2 lg:sticky lg:top-20">
                <div className="flex flex-col items-center">
                  <div className="mb-3 flex w-full max-w-[314px] items-center justify-between px-1">
                    <span className="font-mono text-xs font-medium text-[#85746E]">
                      Превью
                    </span>
                    <div className="flex items-center gap-2">
                      {currentStep === 1 && introType !== "none" && (
                        <button
                          type="button"
                          onClick={() => {
                            setStep1PreviewFocus((prev) =>
                              prev === "intro" ? "question" : "intro",
                            );
                            setPreviewResetSignal((s) => s + 1);
                          }}
                          className="font-sans text-xs font-medium text-[#E8543E] transition-colors hover:text-[#3E2C26]"
                        >
                          {step1PreviewFocus === "intro" ? "Показать вопрос" : "Показать интро"}
                        </button>
                      )}
                      <button
                        type="button"
                        onClick={() => setPreviewResetSignal((s) => s + 1)}
                        className="inline-flex items-center gap-1 font-sans text-xs font-medium text-[#85746E] transition-colors hover:text-[#3E2C26]"
                        title="Сбросить превью"
                      >
                        <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                        Сброс
                      </button>
                    </div>
                  </div>

                  <SmartphoneDemo
                    mode="preview"
                    previewStage={previewStage}
                    resetSignal={previewResetSignal}
                    introType={introType}
                    question={question.trim() || "Пойдёшь гулять в эту пятницу?"}
                    yesLabel={yesLabel}
                    noLabel={noLabel}
                    confirmText={effectiveConfirmText}
                    confirmYesLabel={effectiveConfirmYesLabel}
                    confirmStickerUrl={confirmStickerUrl.trim() || null}
                    dateStickerUrl={dateStickerUrl.trim() || null}
                    activityStickerUrl={activityStickerUrl.trim() || null}
                    dateOptions={effectiveDateOptions}
                    activityOptions={effectiveActivityOptions}
                    noBehavior={noBehavior}
                    theme={theme}
                    stickerUrl={stickerUrl.trim() || null}
                    finalTitle={finalTitle.trim() || DEFAULT_FINAL_TITLE}
                    finalDescription={finalDescription.trim() || DEFAULT_FINAL_DESCRIPTION}
                  />
                </div>
              </aside>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
