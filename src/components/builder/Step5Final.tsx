"use client";

import { RotateCcw } from "lucide-react";
import { DEFAULT_FINAL_DESCRIPTION, DEFAULT_FINAL_TITLE } from "@/lib/invitation";
import { StepNavFooter } from "@/components/builder/StepNavFooter";

interface Step5FinalProps {
  finalTitle: string;
  finalDescription: string;
  submitting: boolean;
  onTitleChange: (val: string) => void;
  onDescriptionChange: (val: string) => void;
  onBack: () => void;
  onSubmit: () => void;
}

/** Step 5: Configure final card headline and short author message; guest choices render below as 2 contrast cards. */
export function Step5Final({
  finalTitle,
  finalDescription,
  submitting,
  onTitleChange,
  onDescriptionChange,
  onBack,
  onSubmit,
}: Step5FinalProps) {
  const isDefault =
    finalTitle === DEFAULT_FINAL_TITLE && finalDescription === DEFAULT_FINAL_DESCRIPTION;

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <span className="font-mono text-xs font-medium text-[#78716C] tabular-nums">
            Шаг 5 из 5
          </span>
          <h1 className="mt-0.5 font-display text-2xl font-medium tracking-tight text-[#1C1917]">
            Итоговый экран
          </h1>
        </div>

        {!isDefault && (
          <button
            type="button"
            onClick={() => {
              onTitleChange(DEFAULT_FINAL_TITLE);
              onDescriptionChange(DEFAULT_FINAL_DESCRIPTION);
            }}
            className="inline-flex items-center gap-1.5 self-start font-sans text-xs font-medium text-[#57534E] transition-colors hover:text-[#1C1917]"
          >
            <RotateCcw className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            Сбросить текст
          </button>
        )}
      </div>

      <section className="space-y-5 rounded-3xl border border-[#E7E0D8] bg-white p-5 sm:p-6">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="final-title-input"
              className="font-sans text-sm font-semibold text-[#1C1917]"
            >
              Радостный заголовок
            </label>
            <span className="font-mono text-xs text-[#78716C] tabular-nums">
              {finalTitle.length}/80
            </span>
          </div>
          <input
            id="final-title-input"
            data-testid="final-title-input"
            type="text"
            maxLength={80}
            value={finalTitle}
            onChange={(e) => onTitleChange(e.target.value)}
            placeholder={DEFAULT_FINAL_TITLE}
            className="h-11 w-full rounded-xl border border-[#E7E0D8] bg-[#FAF7F2] px-3.5 font-sans text-sm text-[#1C1917] placeholder:text-[#78716C] transition-colors focus:border-[#F25C4D] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="final-description-input"
              className="font-sans text-sm font-semibold text-[#1C1917]"
            >
              Короткий текст от тебя
            </label>
            <span className="font-mono text-xs text-[#78716C] tabular-nums">
              {finalDescription.length}/200
            </span>
          </div>
          <textarea
            id="final-description-input"
            data-testid="final-description-input"
            rows={3}
            maxLength={200}
            value={finalDescription}
            onChange={(e) => onDescriptionChange(e.target.value)}
            placeholder={DEFAULT_FINAL_DESCRIPTION}
            className="w-full resize-none rounded-2xl border border-[#E7E0D8] bg-[#FAF7F2] px-4 py-3 font-sans text-sm text-[#1C1917] placeholder:text-[#78716C] transition-colors focus:border-[#F25C4D] focus:bg-white focus:outline-none"
          />
        </div>

        <p className="rounded-2xl border border-[#E7E0D8] bg-[#FAF7F2] px-4 py-3 font-sans text-xs leading-relaxed text-[#57534E]">
          Под текстом автоматически появятся две карточки с выбором гостя: дата со временем и выбранный вайб.
        </p>
      </section>

      <StepNavFooter
        onBack={onBack}
        onSubmit={onSubmit}
        submitting={submitting}
      />
    </div>
  );
}
