"use client";

import { Calendar, X } from "lucide-react";
import { DateCalendarPicker } from "@/components/DateCalendarPicker";
import { TimeInput24 } from "@/components/TimeInput24";
import { StepNavFooter } from "@/components/builder/StepNavFooter";
import { StickerPicker } from "@/components/builder/StickerPicker";
import { getRelativeDateTag, splitDateAndTime } from "@/lib/invitation";
import type { StickerItem } from "@/lib/stickers";

interface Step3DateTimeProps {
  dateOptions: string[];
  dateStickerUrl: string;
  stickers: StickerItem[];
  onChange: (options: string[]) => void;
  onStickerChange: (url: string) => void;
  onBack: () => void;
  onNext: () => void;
}

/** Step 3: Interactive calendar + up to 3 date/time slots prefilled from today. */
export function Step3DateTime({
  dateOptions,
  dateStickerUrl,
  stickers,
  onChange,
  onStickerChange,
  onBack,
  onNext,
}: Step3DateTimeProps) {
  const removeOption = (index: number) => {
    onChange(dateOptions.filter((_, i) => i !== index));
  };

  const updateSlotTime = (index: number, newTime: string) => {
    const current = dateOptions[index];
    if (!current) return;
    const { datePart } = splitDateAndTime(current);
    const nextVal = newTime.trim() ? `${datePart} • ${newTime.trim()}` : datePart;
    const next = [...dateOptions];
    next[index] = nextVal.slice(0, 48);
    onChange(next);
  };

  const addFromCalendar = (formattedSlot: string) => {
    if (dateOptions.length >= 3 || dateOptions.includes(formattedSlot)) return;
    onChange([...dateOptions, formattedSlot]);
  };

  return (
    <div className="space-y-6">
      <div>
        <span className="font-mono text-xs font-medium text-[#85746E] tabular-nums">
          Шаг 3 из 5
        </span>
        <h1 className="mt-0.5 font-display text-2xl font-medium tracking-tight text-[#4A352E]">
          Когда встретимся?
        </h1>
      </div>

      <section className="space-y-5 rounded-3xl border border-[#E7E0D8] bg-white p-5 sm:p-6">
        <div className="flex items-center justify-between gap-2">
          <div className="flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#85746E]" strokeWidth={1.75} aria-hidden="true" />
            <h2 className="font-sans text-sm font-semibold text-[#4A352E]">
              Предложенные даты
            </h2>
          </div>
          <span className="font-mono text-xs text-[#85746E] tabular-nums">
            {dateOptions.length}/3
          </span>
        </div>

        {/* Active date chips */}
        {dateOptions.length > 0 ? (
          <div className="space-y-2">
            {dateOptions.map((option, idx) => {
              const { datePart, timePart } = splitDateAndTime(option);
              const relativeTag = getRelativeDateTag(option);

              return (
                <div
                  key={`${option}-${idx}`}
                  data-testid={`date-slot-${idx}`}
                  className="flex items-center justify-between gap-2 rounded-2xl border border-[#E7E0D8] bg-[#FAF7F2] px-3.5 py-2.5"
                >
                  <div className="flex min-w-0 flex-wrap items-center gap-2">
                    {relativeTag && (
                      <span className="rounded-full bg-[#FFF0EC] px-2.5 py-0.5 font-sans text-[11px] font-semibold text-[#E8543E]">
                        {relativeTag}
                      </span>
                    )}
                    <span className="font-sans text-sm font-semibold text-[#4A352E]">
                      {datePart}
                    </span>
                  </div>

                  <div className="flex shrink-0 items-center gap-2">
                    <TimeInput24
                      aria-label={`Время для ${datePart}`}
                      value={timePart || "19:00"}
                      onChange={(val) => updateSlotTime(idx, val)}
                      placeholder="18:30"
                      className="h-8 w-[68px] rounded-lg border border-[#E7E0D8] bg-white px-2 text-center font-mono text-xs font-medium text-[#4A352E] tabular-nums focus:border-[#F25C4D] focus:outline-none"
                    />
                    <button
                      type="button"
                      data-testid={`remove-date-${idx}`}
                      onClick={() => removeOption(idx)}
                      aria-label={`Удалить ${option}`}
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E7E0D8] bg-white text-[#85746E] transition-colors hover:border-[#4A352E] hover:text-[#3E2C26]"
                    >
                      <X className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="rounded-2xl border border-dashed border-[#D6CDC2] bg-[#FAF7F2] px-4 py-3 font-sans text-xs leading-relaxed text-[#85746E]">
            Слотов нет — гость выберет удобный день и время сам в календаре.
          </div>
        )}

        {/* Interactive mini-calendar from today */}
        <div className="space-y-2 border-t border-[#E7E0D8] pt-4">
          <div className="flex items-center justify-between">
            <span className="font-sans text-xs font-medium text-[#85746E]">
              {dateOptions.length >= 3
                ? "Удали любую дату крестиком, чтобы добавить другую из календаря"
                : "Выбери день в календаре и сразу укажи время"}
            </span>
          </div>

          <DateCalendarPicker
            disabled={dateOptions.length >= 3}
            confirmLabel={(slot) => `Добавить ${slot}`}
            onConfirm={addFromCalendar}
          />
        </div>

        {/* Compact sticker/GIF picker */}
        <div className="space-y-2 border-t border-[#E7E0D8] pt-4">
          <h3 className="font-sans text-xs font-semibold text-[#4A352E]">
            Стикер на экране даты
          </h3>
          <StickerPicker
            stickers={stickers}
            value={dateStickerUrl}
            onChange={onStickerChange}
          />
        </div>
      </section>

      <StepNavFooter onBack={onBack} onNext={onNext} />
    </div>
  );
}
