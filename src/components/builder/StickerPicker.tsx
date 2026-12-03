"use client";

import { Ban, Check } from "lucide-react";
import type { StickerItem } from "@/lib/stickers";

interface StickerPickerProps {
  stickers: StickerItem[];
  value: string;
  onChange: (url: string) => void;
}

export function StickerPicker({ stickers, value, onChange }: StickerPickerProps) {
  return (
    <div className="grid grid-cols-3 gap-2 sm:grid-cols-6">
      {stickers.map((sticker) => {
        const active = value === sticker.url;
        return (
          <button
            key={sticker.id}
            type="button"
            data-testid={`sticker-${sticker.id}`}
            aria-pressed={active}
            onClick={() => onChange(sticker.url)}
            className={`group relative flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-2.5 transition-[border-color,background-color,box-shadow,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D] active:scale-[0.98] ${
              active
                ? "border-[#F25C4D] bg-[#FFF0EC] ring-2 ring-[#F25C4D]/25"
                : "border-[#E7E0D8] bg-[#FAF7F2] hover:border-[#D6CDC2] hover:bg-white"
            }`}
          >
            {active && (
              <span className="absolute top-1.5 right-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-[#F25C4D] text-white">
                <Check className="h-2.5 w-2.5" strokeWidth={2.75} aria-hidden="true" />
              </span>
            )}
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white p-1.5 shadow-2xs">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={sticker.url}
                alt={sticker.label}
                className="h-full w-full object-contain select-none"
              />
            </div>
            <span className="font-sans text-[11px] font-medium leading-tight text-[#1C1917]">
              {sticker.label}
            </span>
          </button>
        );
      })}

      <button
        type="button"
        data-testid="sticker-none"
        aria-pressed={value === ""}
        onClick={() => onChange("")}
        className={`flex flex-col items-center justify-center gap-1.5 rounded-2xl border p-2.5 transition-[border-color,background-color,box-shadow,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D] active:scale-[0.98] ${
          value === ""
            ? "border-[#F25C4D] bg-[#FFF0EC] ring-2 ring-[#F25C4D]/25"
            : "border-[#E7E0D8] bg-[#FAF7F2] hover:border-[#D6CDC2] hover:bg-white"
        }`}
      >
        <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-white text-[#78716C] shadow-2xs">
          <Ban className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
        </div>
        <span className="font-sans text-[11px] font-medium leading-tight text-[#57534E]">
          Без стикера
        </span>
      </button>
    </div>
  );
}
