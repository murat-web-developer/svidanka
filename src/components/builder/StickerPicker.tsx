"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { Ban, Check, ChevronLeft, ChevronRight } from "lucide-react";
import type { StickerItem } from "@/lib/stickers";

interface StickerPickerProps {
  stickers: StickerItem[];
  value: string;
  onChange: (url: string) => void;
}

type PickerEntry =
  | { kind: "none" }
  | { kind: "sticker"; sticker: StickerItem };

const ITEMS_PER_PAGE = 8; // 4 columns x 2 rows

export function StickerPicker({ stickers, value, onChange }: StickerPickerProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  const pages = useMemo(() => {
    const entries: PickerEntry[] = [
      ...stickers.map((sticker) => ({ kind: "sticker" as const, sticker })),
      { kind: "none" },
    ];
    const chunks: PickerEntry[][] = [];
    for (let i = 0; i < entries.length; i += ITEMS_PER_PAGE) {
      chunks.push(entries.slice(i, i + ITEMS_PER_PAGE));
    }
    return chunks;
  }, [stickers]);

  const initialPage = useMemo(() => {
    if (!value) return 0;
    const idx = pages.findIndex((page) =>
      page.some((entry) => entry.kind === "sticker" && entry.sticker.url === value)
    );
    return idx >= 0 ? idx : 0;
  }, [pages, value]);

  const [activePage, setActivePage] = useState(initialPage);

  useEffect(() => {
    const el = scrollRef.current;
    if (!el || initialPage === 0) return;
    el.scrollTo({ left: initialPage * el.clientWidth, behavior: "auto" });
  }, [initialPage]);

  const handleScroll = () => {
    const el = scrollRef.current;
    if (!el || el.clientWidth === 0) return;
    const next = Math.round(el.scrollLeft / el.clientWidth);
    if (next !== activePage && next >= 0 && next < pages.length) {
      setActivePage(next);
    }
  };

  const goToPage = (pageIndex: number) => {
    const el = scrollRef.current;
    if (!el) return;
    const clamped = Math.max(0, Math.min(pages.length - 1, pageIndex));
    setActivePage(clamped);
    el.scrollTo({ left: clamped * el.clientWidth, behavior: "smooth" });
  };

  return (
    <div className="space-y-2.5">
      <div
        ref={scrollRef}
        onScroll={handleScroll}
        className="flex snap-x snap-mandatory overflow-x-auto scroll-smooth [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
      >
        {pages.map((page, pageIdx) => (
          <div
            key={pageIdx}
            className="grid w-full shrink-0 snap-start grid-cols-4 gap-2 p-0.5"
          >
            {page.map((entry) => {
              if (entry.kind === "none") {
                const active = value === "";
                return (
                  <button
                    key="none"
                    type="button"
                    data-testid="sticker-none"
                    aria-pressed={active}
                    onClick={() => onChange("")}
                    className={`relative flex flex-col items-center justify-center gap-1 rounded-xl border p-1.5 transition-[border-color,background-color,box-shadow,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D] active:scale-[0.97] ${
                      active
                        ? "border-[#F25C4D] bg-[#FFF0EC] ring-1 ring-[#F25C4D]/25"
                        : "border-[#E7E0D8] bg-[#FAF7F2] hover:border-[#D6CDC2] hover:bg-white"
                    }`}
                  >
                    <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white text-[#85746E] shadow-2xs sm:h-14 sm:w-14">
                      <Ban className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                    </div>
                    <span className="w-full truncate text-center font-sans text-[10px] font-medium leading-tight text-[#85746E]">
                      Без
                    </span>
                  </button>
                );
              }

              const { sticker } = entry;
              const active = value === sticker.url;
              return (
                <button
                  key={sticker.id}
                  type="button"
                  data-testid={`sticker-${sticker.id}`}
                  aria-pressed={active}
                  onClick={() => onChange(sticker.url)}
                  className={`group relative flex flex-col items-center justify-center gap-1 rounded-xl border p-1.5 transition-[border-color,background-color,box-shadow,transform] duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D] active:scale-[0.97] ${
                    active
                      ? "border-[#F25C4D] bg-[#FFF0EC] ring-1 ring-[#F25C4D]/25"
                      : "border-[#E7E0D8] bg-[#FAF7F2] hover:border-[#D6CDC2] hover:bg-white"
                  }`}
                >
                  {active && (
                    <span className="absolute top-1 right-1 flex h-3.5 w-3.5 items-center justify-center rounded-full bg-[#F25C4D] text-white">
                      <Check className="h-2 w-2" strokeWidth={3} aria-hidden="true" />
                    </span>
                  )}
                  <div className="flex h-12 w-12 items-center justify-center rounded-lg bg-white p-1 shadow-2xs sm:h-14 sm:w-14">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={sticker.url}
                      alt={sticker.label}
                      loading="lazy"
                      decoding="async"
                      className="h-full w-full object-contain select-none"
                    />
                  </div>
                  <span className="w-full truncate text-center font-sans text-[10px] font-medium leading-tight text-[#4A352E]">
                    {sticker.label}
                  </span>
                </button>
              );
            })}
          </div>
        ))}
      </div>

      {pages.length > 1 && (
        <div className="flex items-center justify-center gap-3 pt-0.5">
          <button
            type="button"
            aria-label="Предыдущая страница стикеров"
            disabled={activePage === 0}
            onClick={() => goToPage(activePage - 1)}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E7E0D8] bg-white text-[#4A352E] transition-colors hover:border-[#D6CDC2] hover:bg-[#FAF7F2] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronLeft className="h-3.5 w-3.5" aria-hidden="true" />
          </button>

          <div className="flex items-center gap-1.5" role="tablist" aria-label="Страницы стикеров">
            {pages.map((_, idx) => {
              const isCurrent = idx === activePage;
              return (
                <button
                  key={idx}
                  type="button"
                  role="tab"
                  aria-selected={isCurrent}
                  aria-label={`Страница ${idx + 1}`}
                  onClick={() => goToPage(idx)}
                  className={`h-2 rounded-full transition-all duration-200 ${
                    isCurrent
                      ? "w-4 bg-[#F25C4D]"
                      : "w-2 bg-[#DFD6CE] hover:bg-[#C8BCB2]"
                  }`}
                />
              );
            })}
          </div>

          <button
            type="button"
            aria-label="Следующая страница стикеров"
            disabled={activePage === pages.length - 1}
            onClick={() => goToPage(activePage + 1)}
            className="flex h-7 w-7 items-center justify-center rounded-full border border-[#E7E0D8] bg-white text-[#4A352E] transition-colors hover:border-[#D6CDC2] hover:bg-[#FAF7F2] disabled:cursor-not-allowed disabled:opacity-35"
          >
            <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
