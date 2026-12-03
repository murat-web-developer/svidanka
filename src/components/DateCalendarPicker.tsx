"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, Clock, Plus } from "lucide-react";
import { TimeInput24 } from "@/components/TimeInput24";
import {
  formatDateTimeSlot,
  formatShortRuDate,
  FULL_MONTHS_NOMINATIVE_RU,
  QUICK_TIME_PRESETS,
} from "@/lib/invitation";

const WEEKDAYS_RU = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];

interface DateCalendarPickerProps {
  /** Action button label formatter; if omitted, clicking time or confirm triggers onConfirm immediately. */
  confirmLabel?: (formattedSlot: string) => string;
  /** Disable adding when max slots reached. */
  disabled?: boolean;
  /** Use compact styling for guest card vs builder card. */
  variant?: "builder" | "guest";
  /** Called when user picks date + time. */
  onConfirm: (formattedSlot: string) => void;
  /** Optional live change callback when date/time changes (useful on guest page). */
  onLiveChange?: (formattedSlot: string) => void;
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function isSameDay(a: Date, b: Date): boolean {
  return (
    a.getFullYear() === b.getFullYear() &&
    a.getMonth() === b.getMonth() &&
    a.getDate() === b.getDate()
  );
}

/** Interactive month mini-calendar (past dates disabled) + time selector right after date pick. */
export function DateCalendarPicker({
  confirmLabel,
  disabled = false,
  variant = "builder",
  onConfirm,
  onLiveChange,
}: DateCalendarPickerProps) {
  const [today, setToday] = useState<Date | null>(null);
  const [viewYear, setViewYear] = useState(2026);
  const [viewMonth, setViewMonth] = useState(0);
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [selectedTime, setSelectedTime] = useState("19:00");

  useEffect(() => {
    const now = startOfDay(new Date());
    setToday(now);
    setViewYear(now.getFullYear());
    setViewMonth(now.getMonth());
  }, []);

  if (!today) {
    return (
      <div className="h-[248px] rounded-2xl border border-[#E7E0D8] bg-[#FAF7F2] p-4" />
    );
  }

  const canGoPrev =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  const goPrevMonth = () => {
    if (!canGoPrev) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const goNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const firstOfMonth = new Date(viewYear, viewMonth, 1);
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  // Convert Sunday=0..Saturday=6 into Monday=0..Sunday=6
  const startOffset = (firstOfMonth.getDay() + 6) % 7;

  const cells: Array<Date | null> = [];
  for (let i = 0; i < startOffset; i++) cells.push(null);
  for (let day = 1; day <= daysInMonth; day++) {
    cells.push(new Date(viewYear, viewMonth, day));
  }

  const handleDayClick = (date: Date) => {
    if (disabled || date < today) return;
    setSelectedDate(date);
    if (onLiveChange) {
      onLiveChange(formatDateTimeSlot(date, selectedTime));
    }
  };

  const handleTimeChange = (nextTime: string) => {
    setSelectedTime(nextTime);
    if (selectedDate && onLiveChange) {
      onLiveChange(formatDateTimeSlot(selectedDate, nextTime));
    }
  };

  const formattedPreview = selectedDate
    ? formatDateTimeSlot(selectedDate, selectedTime)
    : "";

  const isGuest = variant === "guest";

  return (
    <div
      className={`rounded-2xl border p-4 ${
        isGuest
          ? "border-[#E7E0D8] bg-white text-[#1C1917] shadow-lg"
          : "border-[#E7E0D8] bg-[#FAF7F2] text-[#1C1917]"
      }`}
    >
      {/* Month header */}
      <div className="mb-3 flex items-center justify-between">
        <button
          type="button"
          onClick={goPrevMonth}
          disabled={!canGoPrev}
          aria-label="Предыдущий месяц"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E7E0D8] bg-white text-[#1C1917] transition-colors hover:border-[#1C1917] disabled:cursor-not-allowed disabled:opacity-35"
        >
          <ChevronLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>

        <span className="font-sans text-sm font-semibold text-[#1C1917]">
          {FULL_MONTHS_NOMINATIVE_RU[viewMonth]} {viewYear}
        </span>

        <button
          type="button"
          onClick={goNextMonth}
          aria-label="Следующий месяц"
          className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[#E7E0D8] bg-white text-[#1C1917] transition-colors hover:border-[#1C1917]"
        >
          <ChevronRight className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </button>
      </div>

      {/* Weekdays */}
      <div className="mb-1.5 grid grid-cols-7 gap-1 text-center">
        {WEEKDAYS_RU.map((wd) => (
          <span key={wd} className="font-mono text-[11px] font-medium text-[#78716C]">
            {wd}
          </span>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7 gap-1">
        {cells.map((cell, idx) => {
          if (!cell) {
            return <div key={`empty-${idx}`} className="h-9" />;
          }
          const isPast = cell < today;
          const isToday = isSameDay(cell, today);
          const isSelected = selectedDate ? isSameDay(cell, selectedDate) : false;

          return (
            <button
              key={cell.toISOString()}
              type="button"
              disabled={isPast || disabled}
              data-testid={`calendar-day-${cell.getDate()}`}
              onClick={() => handleDayClick(cell)}
              className={`relative flex h-9 items-center justify-center rounded-xl font-mono text-xs font-medium tabular-nums transition-colors ${
                isSelected
                  ? "bg-[#F25C4D] font-semibold text-white shadow-sm"
                  : isPast || disabled
                    ? "cursor-not-allowed text-[#A8A29E]/55"
                    : isToday
                      ? "border border-[#F25C4D] bg-[#FFF0EC] font-semibold text-[#E8543E] hover:bg-[#F25C4D] hover:text-white"
                      : "bg-white text-[#1C1917] hover:border hover:border-[#1C1917]"
              }`}
            >
              {cell.getDate()}
            </button>
          );
        })}
      </div>

      {/* Time picker appears right after picking a date */}
      {selectedDate && !disabled && (
        <div className="mt-4 space-y-3 border-t border-[#E7E0D8] pt-3.5">
          <div className="flex items-center justify-between gap-2">
            <span className="inline-flex items-center gap-1.5 font-sans text-xs font-semibold text-[#1C1917]">
              <Clock className="h-3.5 w-3.5 text-[#F25C4D]" strokeWidth={2} aria-hidden="true" />
              Время на {formatShortRuDate(selectedDate)}
            </span>

            <TimeInput24
              aria-label="Своё время"
              value={selectedTime}
              onChange={handleTimeChange}
              placeholder="18:30"
              className="h-8 w-[68px] rounded-lg border border-[#E7E0D8] bg-white px-2 text-center font-mono text-xs font-medium text-[#1C1917] tabular-nums focus:border-[#F25C4D] focus:outline-none"
            />
          </div>

          <div className="flex flex-wrap gap-1.5">
            {QUICK_TIME_PRESETS.map((t) => {
              const active = selectedTime === t;
              return (
                <button
                  key={t}
                  type="button"
                  onClick={() => handleTimeChange(t)}
                  className={`rounded-lg border px-2.5 py-1 font-mono text-xs tabular-nums transition-colors ${
                    active
                      ? "border-[#1C1917] bg-[#1C1917] font-semibold text-white"
                      : "border-[#E7E0D8] bg-white text-[#57534E] hover:border-[#1C1917] hover:text-[#1C1917]"
                  }`}
                >
                  {t}
                </button>
              );
            })}
          </div>

          <button
            type="button"
            data-testid="calendar-confirm-btn"
            onClick={() => {
              if (!formattedPreview) return;
              onConfirm(formattedPreview);
              setSelectedDate(null);
            }}
            className="inline-flex h-10 w-full items-center justify-center gap-1.5 rounded-full bg-[#F25C4D] px-4 font-sans text-xs font-semibold text-white transition-colors hover:bg-[#E8543E]"
          >
            <Plus className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
            {confirmLabel ? confirmLabel(formattedPreview) : `Выбрать ${formattedPreview}`}
          </button>
        </div>
      )}
    </div>
  );
}
