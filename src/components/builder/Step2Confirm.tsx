"use client";

import type { StickerItem } from "@/lib/stickers";
import { DEFAULT_CONFIRM_TEXT, DEFAULT_CONFIRM_YES_LABEL } from "@/lib/invitation";
import { StickerPicker } from "@/components/builder/StickerPicker";
import { StepNavFooter } from "@/components/builder/StepNavFooter";

interface Step2ConfirmProps {
  confirmText: string;
  confirmYesLabel: string;
  confirmStickerUrl: string;
  stickers: StickerItem[];
  onChange: (value: string) => void;
  onYesLabelChange: (value: string) => void;
  onStickerChange: (url: string) => void;
  onBack: () => void;
  onNext: () => void;
}

/** Step 2: Mandatory confirmation screen shown right after clicking "Yes". */
export function Step2Confirm({
  confirmText,
  confirmYesLabel,
  confirmStickerUrl,
  stickers,
  onChange,
  onYesLabelChange,
  onStickerChange,
  onBack,
  onNext,
}: Step2ConfirmProps) {
  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono text-xs font-medium text-[#78716C] tabular-nums">
          Шаг 2 из 5
        </span>
        <h1 className="mt-0.5 font-display text-2xl font-medium tracking-tight text-[#1C1917]">
          Повторный вопрос
        </h1>
      </div>

      {/* 1. Confirmation text + button label */}
      <section className="space-y-4 rounded-3xl border border-[#E7E0D8] bg-white p-5 sm:p-6">
        <div>
          <div className="mb-1.5 flex items-center justify-between">
            <label
              htmlFor="confirm-text-input"
              className="font-sans text-sm font-semibold text-[#1C1917]"
            >
              Текст подтверждения
            </label>
            <span className="font-mono text-xs text-[#78716C] tabular-nums">
              {confirmText.length}/140
            </span>
          </div>
          <textarea
            id="confirm-text-input"
            data-testid="confirm-text-input"
            rows={2}
            maxLength={140}
            value={confirmText}
            onChange={(e) => onChange(e.target.value)}
            placeholder={DEFAULT_CONFIRM_TEXT}
            className="w-full resize-none rounded-2xl border border-[#E7E0D8] bg-[#FAF7F2] px-4 py-3 font-sans text-sm text-[#1C1917] placeholder:text-[#78716C] transition-colors focus:border-[#F25C4D] focus:bg-white focus:outline-none"
          />
        </div>

        <div>
          <label
            htmlFor="confirm-yes-label-input"
            className="mb-1.5 block font-sans text-sm font-semibold text-[#1C1917]"
          >
            Текст кнопки
          </label>
          <input
            id="confirm-yes-label-input"
            data-testid="confirm-yes-label-input"
            type="text"
            maxLength={24}
            value={confirmYesLabel}
            onChange={(e) => onYesLabelChange(e.target.value)}
            placeholder={DEFAULT_CONFIRM_YES_LABEL}
            className="h-10 w-full rounded-xl border border-[#E7E0D8] bg-[#FAF7F2] px-3.5 font-sans text-sm text-[#1C1917] placeholder:text-[#78716C] transition-colors focus:border-[#F25C4D] focus:bg-white focus:outline-none"
          />
        </div>
      </section>

      {/* 2. Safe sticker from public/stickers/ */}
      <section className="rounded-3xl border border-[#E7E0D8] bg-white p-5 sm:p-6">
        <h2 className="mb-3 font-sans text-sm font-semibold text-[#1C1917]">
          Стикер на экране
        </h2>
        <StickerPicker
          stickers={stickers}
          value={confirmStickerUrl}
          onChange={onStickerChange}
        />
      </section>

      <StepNavFooter onBack={onBack} onNext={onNext} />
    </div>
  );
}
