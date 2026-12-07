"use client";

import { useState } from "react";
import Link from "next/link";
import { Bookmark, Check, Copy, ExternalLink, RotateCcw, Send } from "lucide-react";
import { HeartQrCard } from "@/components/HeartQrCode";

interface CreateSuccessProps {
  guestSlug: string;
  adminToken: string;
  question: string;
  onCreateAnother: () => void;
}

export function CreateSuccess({
  guestSlug,
  adminToken,
  question,
  onCreateAnother,
}: CreateSuccessProps) {
  const [copiedKey, setCopiedKey] = useState<"guest" | "admin" | null>(null);
  const [showQr, setShowQr] = useState(false);

  const origin = typeof window !== "undefined" ? window.location.origin : "";
  const guestUrl = `${origin}/i/${guestSlug}`;
  const adminUrl = `${origin}/d/${adminToken}`;
  const telegramShareUrl = `https://t.me/share/url?url=${encodeURIComponent(guestUrl)}&text=${encodeURIComponent(question.trim())}`;

  const copyUrl = async (url: string, key: "guest" | "admin") => {
    try {
      await navigator.clipboard.writeText(url);
      setCopiedKey(key);
      window.setTimeout(() => setCopiedKey(null), 1800);
    } catch {
      // Fallback ignored if clipboard blocked
    }
  };

  return (
    <section
      data-testid="create-success"
      className="mx-auto max-w-2xl rounded-3xl border border-[#E7E0D8] bg-white p-6 shadow-sm sm:p-8"
    >
      <div className="inline-flex items-center gap-2 rounded-full bg-[#EAF7F0] px-3 py-1 font-mono text-xs font-medium text-[#16794C]">
        <Check className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
        Готово
      </div>

      <h1 className="mt-3 font-display text-2xl font-medium tracking-tight text-[#4A352E] sm:text-3xl">
        Ссылки созданы
      </h1>

      <div className="mt-6 space-y-4">
        <div className="rounded-2xl border border-[#E7E0D8] bg-[#FAF7F2] p-4">
          <p className="font-sans text-xs font-semibold text-[#85746E]">
            Для получателя
          </p>
          <p className="mt-1 break-all font-mono text-sm text-[#4A352E]" data-testid="guest-link">
            {guestUrl}
          </p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => copyUrl(guestUrl, "guest")}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[#D6CDC2] bg-white px-4 font-sans text-sm font-medium text-[#4A352E] transition-colors hover:border-[#4A352E]"
            >
              {copiedKey === "guest" ? (
                <>
                  <Check className="h-4 w-4 text-[#16794C]" aria-hidden="true" />
                  Скопировано
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-[#85746E]" aria-hidden="true" />
                  Копировать
                </>
              )}
            </button>

            <a
              href={telegramShareUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#F25C4D] px-4 font-sans text-sm font-medium text-white shadow-sm shadow-[#F25C4D]/25 transition-colors hover:bg-[#E8543E]"
            >
              <Send className="h-4 w-4" aria-hidden="true" />
              Отправить в Telegram
            </a>

            <button
              type="button"
              onClick={() => setShowQr((prev) => !prev)}
              aria-expanded={showQr}
              data-testid="toggle-heart-qr"
              className={`inline-flex h-10 items-center justify-center gap-1.5 rounded-full border px-4 font-sans text-sm font-medium transition-colors ${
                showQr
                  ? "border-[#E84C3D] bg-[#FFF0EC] text-[#E84C3D]"
                  : "border-[#D6CDC2] bg-white text-[#4A352E] hover:border-[#4A352E]"
              }`}
            >
              QR-сердечко 💌
            </button>
          </div>

          {showQr && (
            <HeartQrCard
              url={guestUrl}
              fileName={`svidanka-${guestSlug}-qr.png`}
            />
          )}
        </div>

        <div className="rounded-2xl border border-[#E7E0D8] bg-[#FAF7F2] p-4">
          <p className="font-sans text-xs font-semibold text-[#85746E]">
            Твой отчёт
          </p>
          <p className="mt-1 break-all font-mono text-sm text-[#4A352E]" data-testid="admin-link">
            {adminUrl}
          </p>
          <div className="mt-3 flex flex-wrap gap-2.5">
            <button
              type="button"
              onClick={() => copyUrl(adminUrl, "admin")}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full border border-[#D6CDC2] bg-white px-4 font-sans text-sm font-medium text-[#4A352E] transition-colors hover:border-[#4A352E]"
            >
              {copiedKey === "admin" ? (
                <>
                  <Check className="h-4 w-4 text-[#16794C]" aria-hidden="true" />
                  Скопировано
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 text-[#85746E]" aria-hidden="true" />
                  Копировать
                </>
              )}
            </button>

            <Link
              href={`/d/${adminToken}`}
              className="inline-flex h-10 items-center justify-center gap-1.5 rounded-full bg-[#4A352E] px-4 font-sans text-sm font-medium text-white transition-colors hover:bg-[#3E2C26]"
            >
              <ExternalLink className="h-4 w-4" aria-hidden="true" />
              Открыть дашборд
            </Link>
          </div>
        </div>

        <div className="flex items-start gap-3 rounded-2xl border border-[#F25C4D]/35 bg-[#FFF0EC] p-4">
          <Bookmark
            className="mt-0.5 h-5 w-5 shrink-0 text-[#E8543E]"
            strokeWidth={2}
            aria-hidden="true"
          />
          <p className="font-sans text-xs leading-relaxed text-[#4A352E]">
            Сохрани адрес отчёта в закладки — там появятся статус, время открытия и число попыток отказа.
          </p>
        </div>

        <div className="pt-2">
          <button
            type="button"
            onClick={onCreateAnother}
            className="inline-flex h-10 items-center gap-1.5 font-sans text-sm font-medium text-[#85746E] transition-colors hover:text-[#3E2C26]"
          >
            <RotateCcw className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Создать ещё одно приглашение
          </button>
        </div>
      </div>
    </section>
  );
}
