"use client";

import { Check, CloudFog, Heart, Zap } from "lucide-react";
import { INTRO_OPTIONS, type IntroType } from "@/lib/invitation";

interface IntroPickerProps {
  value: IntroType;
  onChange: (intro: IntroType) => void;
}

function IntroMiniVisual({ id, active }: { id: IntroType; active: boolean }) {
  const accent = active ? "text-[#E8543E]" : "text-[#85746E]";
  const trackBg = active ? "bg-[#F25C4D]/15 border-[#F25C4D]/35" : "bg-[#F3EDE4] border-[#E7E0D8]";

  switch (id) {
    case "none":
      return (
        <div className={`flex h-10 w-full items-center justify-center rounded-xl border ${trackBg}`}>
          <Zap className={`h-4 w-4 ${accent}`} strokeWidth={1.75} aria-hidden="true" />
        </div>
      );
    case "heart":
      return (
        <div className={`flex h-10 w-full items-center justify-center rounded-xl border ${trackBg}`}>
          <div className="flex h-7 w-7 items-center justify-center rounded-full border-2 border-dashed border-[#F25C4D]/60">
            <Heart className="h-3.5 w-3.5 fill-[#F25C4D] text-[#F25C4D]" aria-hidden="true" />
          </div>
        </div>
      );
    case "fog":
      return (
        <div className={`relative flex h-10 w-full items-center justify-center overflow-hidden rounded-xl border ${trackBg}`}>
          <div className="absolute inset-0 bg-white/55 backdrop-blur-[2px]" aria-hidden="true" />
          <CloudFog className={`relative z-10 h-4 w-4 ${accent}`} strokeWidth={1.75} aria-hidden="true" />
        </div>
      );
    case "letter":
      return (
        <div className={`relative flex h-10 w-full items-end justify-center overflow-hidden rounded-xl border pt-2 ${trackBg}`}>
          <div className="flex h-7 w-9 items-center justify-center rounded-t-md border border-b-0 border-[#4A352E]/70 bg-[#FFF7ED] shadow-2xs">
            <Heart className="h-3 w-3 fill-[#E11D48] text-[#E11D48]" aria-hidden="true" />
          </div>
          <div className="pointer-events-none absolute inset-x-4 bottom-0 h-3 rounded-b-sm border-t border-[#4C0519]/40 bg-[#9F1239]/80" />
        </div>
      );
  }
}

export function IntroPicker({ value, onChange }: IntroPickerProps) {
  const visibleOptions = INTRO_OPTIONS.filter((opt) => opt.id !== "none");

  return (
    <div className="grid grid-cols-3 gap-2.5">
      {visibleOptions.map((opt) => {
        const active = value === opt.id;
        return (
          <button
            key={opt.id}
            type="button"
            data-testid={`intro-${opt.id}`}
            aria-pressed={active}
            onClick={() => onChange(opt.id)}
            className={`group relative flex touch-manipulation flex-col rounded-2xl border p-2.5 text-left transition-[border-color,background-color,box-shadow] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D] active:scale-[0.98] ${
              active
                ? "border-[#F25C4D] bg-[#FFF0EC] ring-2 ring-[#F25C4D]/25"
                : "border-[#E7E0D8] bg-[#FAF7F2] hover:border-[#D6CDC2] hover:bg-white"
            }`}
          >
            {active && (
              <span className="absolute top-2 right-2 z-10 flex h-4 w-4 items-center justify-center rounded-full bg-[#F25C4D] text-white">
                <Check className="h-2.5 w-2.5" strokeWidth={2.75} aria-hidden="true" />
              </span>
            )}
            <IntroMiniVisual id={opt.id} active={active} />
            <span className="mt-2 block font-sans text-xs font-semibold leading-tight text-[#4A352E]">
              {opt.label}
            </span>
            <span className="mt-0.5 block font-sans text-[11px] leading-tight text-[#85746E]">
              {opt.hint}
            </span>
          </button>
        );
      })}
    </div>
  );
}
