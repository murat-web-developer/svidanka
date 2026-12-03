"use client";

import { Check } from "lucide-react";

export interface BuilderStep {
  id: 1 | 2 | 3 | 4 | 5;
  title: string;
  shortTitle: string;
}

export const BUILDER_STEPS: BuilderStep[] = [
  { id: 1, title: "Основа", shortTitle: "Основа" },
  { id: 2, title: "Проверка", shortTitle: "Проверка" },
  { id: 3, title: "Дата", shortTitle: "Дата" },
  { id: 4, title: "Вайб", shortTitle: "Вайб" },
  { id: 5, title: "Финал", shortTitle: "Финал" },
];

interface StepProgressProps {
  currentStep: 1 | 2 | 3 | 4 | 5;
  maxVisitedStep: 1 | 2 | 3 | 4 | 5;
  onSelectStep: (step: 1 | 2 | 3 | 4 | 5) => void;
}

export function StepProgress({
  currentStep,
  maxVisitedStep,
  onSelectStep,
}: StepProgressProps) {
  const progressPct = ((currentStep - 1) / (BUILDER_STEPS.length - 1)) * 100;

  return (
    <nav aria-label="Шаги конструктора" className="mb-6 sm:mb-8">
      <div className="rounded-2xl border border-[#E7E0D8] bg-white px-3 py-3 sm:px-5 sm:py-4">
        <div className="relative">
          {/* Connecting track on desktop/tablet */}
          <div
            aria-hidden="true"
            className="absolute top-4 right-6 left-6 hidden h-0.5 bg-[#E7E0D8] sm:block"
          >
            <div
              className="h-full bg-[#F25C4D] transition-[width] duration-300 ease-out"
              style={{ width: `${progressPct}%` }}
            />
          </div>

          <ol className="relative z-10 grid grid-cols-5 gap-1.5 sm:gap-2">
            {BUILDER_STEPS.map((step) => {
              const isCurrent = step.id === currentStep;
              const isDone = step.id < currentStep || (step.id <= maxVisitedStep && !isCurrent && step.id < currentStep);

              return (
                <li key={step.id} className="flex flex-col items-center">
                  <button
                    type="button"
                    data-testid={`step-nav-${step.id}`}
                    aria-current={isCurrent ? "step" : undefined}
                    onClick={() => onSelectStep(step.id)}
                    className="group flex w-full flex-col items-center gap-1.5 rounded-xl py-1 text-center transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D]"
                  >
                    <span
                      className={`flex h-8 w-8 items-center justify-center rounded-full border font-mono text-xs font-semibold tabular-nums transition-[background-color,border-color,color,transform] duration-200 ${
                        isCurrent
                          ? "border-[#F25C4D] bg-[#F25C4D] text-white shadow-sm shadow-[#F25C4D]/25"
                          : isDone
                            ? "border-[#1C1917] bg-[#1C1917] text-white"
                            : "border-[#D6CDC2] bg-[#FAF7F2] text-[#57534E] group-hover:border-[#1C1917] group-hover:text-[#1C1917]"
                      }`}
                    >
                      {isDone ? (
                        <Check className="h-3.5 w-3.5" strokeWidth={2.5} aria-hidden="true" />
                      ) : (
                        step.id
                      )}
                    </span>

                    <span
                      className={`hidden font-sans text-xs leading-tight sm:block ${
                        isCurrent
                          ? "font-semibold text-[#1C1917]"
                          : "font-medium text-[#57534E] group-hover:text-[#1C1917]"
                      }`}
                    >
                      {step.title}
                    </span>
                    <span
                      className={`block font-sans text-[11px] leading-tight sm:hidden ${
                        isCurrent ? "font-semibold text-[#1C1917]" : "text-[#78716C]"
                      }`}
                    >
                      {step.shortTitle}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        </div>
      </div>
    </nav>
  );
}
