"use client";

import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";

interface StepStubProps {
  step: 2 | 3 | 4 | 5;
  title: string;
  description: string;
  submitting?: boolean;
  onBack: () => void;
  onNext: () => void;
  onSubmit?: () => void;
}

export function StepStub({
  step,
  title,
  description,
  submitting = false,
  onBack,
  onNext,
  onSubmit,
}: StepStubProps) {
  const isLast = step === 5;

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono text-xs font-medium text-[#85746E] tabular-nums">
          Шаг {step} из 5
        </span>
        <h1 className="mt-0.5 font-display text-2xl font-medium tracking-tight text-[#4A352E]">
          {title}
        </h1>
      </div>

      <section className="rounded-3xl border border-[#E7E0D8] bg-white p-6 sm:p-8">
        <p className="font-sans text-sm leading-relaxed text-[#85746E]">
          {description}
        </p>
        <div className="mt-4 rounded-2xl border border-dashed border-[#D6CDC2] bg-[#FAF7F2] px-4 py-3 font-sans text-xs text-[#85746E]">
          Настройка этого шага появится в следующей части. Пока используются базовые значения по умолчанию, их можно увидеть в превью телефона.
        </div>
      </section>

      <div className="flex items-center justify-between gap-3 pt-1">
        <button
          type="button"
          data-testid="step-back-btn"
          onClick={onBack}
          className="inline-flex h-11 items-center justify-center gap-2 rounded-full border border-[#D6CDC2] bg-white px-5 font-sans text-sm font-medium text-[#4A352E] transition-colors hover:border-[#4A352E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D]"
        >
          <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
          Назад
        </button>

        {isLast && onSubmit ? (
          <button
            type="button"
            data-testid="submit-invitation-btn"
            disabled={submitting}
            onClick={onSubmit}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#F25C4D] px-6 font-sans text-sm font-semibold text-white shadow-sm shadow-[#F25C4D]/25 transition-colors hover:bg-[#E8543E] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D]"
          >
            {submitting ? (
              <>
                <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                Создаём...
              </>
            ) : (
              <>
                <Check className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
                Создать приглашение
              </>
            )}
          </button>
        ) : (
          <button
            type="button"
            data-testid="step-next-btn"
            onClick={onNext}
            className="inline-flex h-11 items-center justify-center gap-2 rounded-full bg-[#F25C4D] px-6 font-sans text-sm font-semibold text-white shadow-sm shadow-[#F25C4D]/25 transition-colors hover:bg-[#E8543E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D]"
          >
            Далее
            <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
          </button>
        )}
      </div>
    </div>
  );
}
