"use client";

import { ArrowRight, Check } from "lucide-react";
import {
  type IntroType,
  type InvitationTheme,
  NO_BEHAVIOR_OPTIONS,
  type NoBehavior,
} from "@/lib/invitation";
import type { StickerItem } from "@/lib/stickers";
import { IntroPicker } from "@/components/builder/IntroPicker";
import { StickerPicker } from "@/components/builder/StickerPicker";
import { VibePicker } from "@/components/builder/VibePicker";

interface Step1InvitationProps {
  theme: InvitationTheme;
  onThemeChange: (theme: InvitationTheme) => void;
  introType: IntroType;
  onIntroChange: (intro: IntroType) => void;
  stickerUrl: string;
  onStickerChange: (url: string) => void;
  stickers: StickerItem[];
  question: string;
  onQuestionChange: (val: string) => void;
  yesLabel: string;
  onYesLabelChange: (val: string) => void;
  noLabel: string;
  onNoLabelChange: (val: string) => void;
  noBehavior: NoBehavior;
  onNoBehaviorChange: (behavior: NoBehavior) => void;
  onNext: () => void;
}

export function Step1Invitation({
  theme,
  onThemeChange,
  introType,
  onIntroChange,
  stickerUrl,
  onStickerChange,
  stickers,
  question,
  onQuestionChange,
  yesLabel,
  onYesLabelChange,
  noLabel,
  onNoLabelChange,
  noBehavior,
  onNoBehaviorChange,
  onNext,
}: Step1InvitationProps) {
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <span className="font-mono text-xs font-medium text-[#85746E] tabular-nums">
          Шаг 1 из 5
        </span>
        <h1 className="mt-0.5 font-display text-2xl font-medium tracking-tight text-[#4A352E]">
          Основа открытки
        </h1>
      </div>

      {/* 1. Vibe / animated background */}
      <section className="rounded-3xl border border-[#E7E0D8] bg-white p-5 sm:p-6">
        <h2 className="mb-3 font-sans text-sm font-semibold text-[#4A352E]">
          Фон и палитра
        </h2>
        <VibePicker value={theme} onChange={onThemeChange} />
      </section>

      {/* 2. Intro surprise */}
      <section className="rounded-3xl border border-[#E7E0D8] bg-white p-5 sm:p-6">
        <h2 className="mb-3 font-sans text-sm font-semibold text-[#4A352E]">
          Начальный экран
        </h2>
        <IntroPicker value={introType} onChange={onIntroChange} />
      </section>

      {/* 3. Sticker */}
      <section className="rounded-3xl border border-[#E7E0D8] bg-white p-5 sm:p-6">
        <h2 className="mb-3 font-sans text-sm font-semibold text-[#4A352E]">
          Стикер
        </h2>
        <StickerPicker stickers={stickers} value={stickerUrl} onChange={onStickerChange} />
      </section>

      {/* 4. Question & button labels */}
      <section className="space-y-4 rounded-3xl border border-[#E7E0D8] bg-white p-5 sm:p-6">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="invitation-question"
              className="font-sans text-sm font-semibold text-[#4A352E]"
            >
              Вопрос
            </label>
            <span className="font-mono text-xs text-[#85746E] tabular-nums">
              {question.length}/140
            </span>
          </div>
          <textarea
            id="invitation-question"
            data-testid="question-input"
            rows={2}
            maxLength={140}
            value={question}
            onChange={(e) => onQuestionChange(e.target.value)}
            placeholder="Например: Пойдёшь гулять в пятницу?"
            className="w-full resize-none rounded-2xl border border-[#E7E0D8] bg-[#FAF7F2] px-4 py-3 font-sans text-sm text-[#4A352E] placeholder:text-[#85746E] transition-colors focus:border-[#F25C4D] focus:bg-white focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
          <div>
            <label
              htmlFor="yes-label"
              className="mb-1.5 block font-sans text-xs font-semibold text-[#85746E]"
            >
              Кнопка согласия
            </label>
            <input
              id="yes-label"
              data-testid="yes-label-input"
              type="text"
              maxLength={24}
              value={yesLabel}
              onChange={(e) => onYesLabelChange(e.target.value)}
              placeholder="Да!"
              className="h-10 w-full rounded-xl border border-[#E7E0D8] bg-[#FAF7F2] px-3.5 font-sans text-sm text-[#4A352E] placeholder:text-[#85746E] transition-colors focus:border-[#F25C4D] focus:bg-white focus:outline-none"
            />
          </div>

          <div>
            <label
              htmlFor="no-label"
              className="mb-1.5 block font-sans text-xs font-semibold text-[#85746E]"
            >
              Кнопка отказа
            </label>
            <input
              id="no-label"
              data-testid="no-label-input"
              type="text"
              maxLength={24}
              value={noLabel}
              onChange={(e) => onNoLabelChange(e.target.value)}
              placeholder="Нет"
              className="h-10 w-full rounded-xl border border-[#E7E0D8] bg-[#FAF7F2] px-3.5 font-sans text-sm text-[#4A352E] placeholder:text-[#85746E] transition-colors focus:border-[#F25C4D] focus:bg-white focus:outline-none"
            />
          </div>
        </div>
      </section>

      {/* 5. No button behavior */}
      <section className="rounded-3xl border border-[#E7E0D8] bg-white p-5 sm:p-6">
        <h2 className="mb-3 font-sans text-sm font-semibold text-[#4A352E]">
          Поведение кнопки отказа
        </h2>

        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-3">
          {NO_BEHAVIOR_OPTIONS.map((opt) => {
            const active = noBehavior === opt.id;
            return (
              <button
                key={opt.id}
                type="button"
                data-testid={`behavior-${opt.id}`}
                aria-pressed={active}
                onClick={() => onNoBehaviorChange(opt.id)}
                className={`relative flex items-start rounded-2xl border p-3.5 text-left transition-[border-color,background-color,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D] active:scale-[0.99] ${
                  active
                    ? "border-[#F25C4D] bg-[#FFF0EC] ring-2 ring-[#F25C4D]/25"
                    : "border-[#E7E0D8] bg-[#FAF7F2] hover:border-[#D6CDC2] hover:bg-white"
                }`}
              >
                <span className="min-w-0 flex-1 pr-5">
                  <span className="block font-sans text-sm font-semibold text-[#4A352E]">
                    {opt.label}
                  </span>
                  <span className="mt-1 block font-sans text-xs leading-snug text-[#85746E]">
                    {opt.hint}
                  </span>
                </span>
                {active && (
                  <span className="absolute top-3 right-3 flex h-4 w-4 items-center justify-center rounded-full bg-[#F25C4D] text-white">
                    <Check className="h-2.5 w-2.5" strokeWidth={2.75} aria-hidden="true" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      {/* Next step CTA */}
      <div className="flex items-center justify-end pt-1">
        <button
          type="button"
          data-testid="step-next-btn"
          onClick={onNext}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#F25C4D] px-6 font-sans text-sm font-semibold text-white shadow-sm shadow-[#F25C4D]/25 transition-colors hover:bg-[#E8543E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D]"
        >
          Далее
          <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
