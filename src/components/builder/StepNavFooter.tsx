"use client";

import { ArrowLeft, ArrowRight, Check, Loader2 } from "lucide-react";

interface StepNavFooterProps {
  onBack: () => void;
  onNext?: () => void;
  onSubmit?: () => void;
  submitting?: boolean;
  nextLabel?: string;
}

/** Shared back / next / submit footer for builder steps 2 through 5. */
export function StepNavFooter({
  onBack,
  onNext,
  onSubmit,
  submitting = false,
  nextLabel = "Далее",
}: StepNavFooterProps) {
  return (
    <div className="flex items-center justify-between gap-3 pt-1">
      <button
        type="button"
        data-testid="step-back-btn"
        onClick={onBack}
        className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full border border-[#D6CDC2] bg-white px-5 font-sans text-sm font-medium text-[#4A352E] transition-colors hover:border-[#4A352E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D]"
      >
        <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        Назад
      </button>

      {onSubmit ? (
        <button
          type="button"
          data-testid="submit-invitation-btn"
          disabled={submitting}
          onClick={onSubmit}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#F25C4D] px-6 font-sans text-sm font-semibold text-white shadow-sm shadow-[#F25C4D]/25 transition-colors hover:bg-[#E8543E] disabled:opacity-60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D]"
        >
          {submitting ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
              Создаём...
            </>
          ) : (
            <>
              <Check className="h-4 w-4" strokeWidth={2.2} aria-hidden="true" />
              Создать
            </>
          )}
        </button>
      ) : (
        <button
          type="button"
          data-testid="step-next-btn"
          onClick={onNext}
          className="inline-flex h-11 shrink-0 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#F25C4D] px-6 font-sans text-sm font-semibold text-white shadow-sm shadow-[#F25C4D]/25 transition-colors hover:bg-[#E8543E] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D]"
        >
          {nextLabel}
          <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
