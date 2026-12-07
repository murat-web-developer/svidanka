"use client";

import { useEffect, useState, useTransition } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  ArrowLeft,
  Bookmark,
  Calendar,
  Check,
  Copy,
  RefreshCw,
  Send,
  Sparkles,
} from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";
import { HeartQrCard } from "@/components/HeartQrCode";

interface DashboardClientProps {
  guestSlug: string;
  question: string;
  status: string;
  openedAt: string | null;
  noAttempts: number;
  chosenDate: string | null;
  chosenActivity: string | null;
}

function getNoAttemptsCaption(count: number): string {
  if (count <= 0) return "Согласились без сопротивления";
  if (count <= 3) return "Немного подумали";
  return "Упорно пытались сбежать!";
}

function formatOpenedAt(iso: string): string {
  try {
    return new Intl.DateTimeFormat("ru-RU", {
      day: "numeric",
      month: "long",
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(iso));
  } catch {
    return iso;
  }
}

export function DashboardClient({
  guestSlug,
  question,
  status,
  openedAt,
  noAttempts,
  chosenDate,
  chosenActivity,
}: DashboardClientProps) {
  const router = useRouter();
  const [isRefreshing, startRefresh] = useTransition();
  const [copied, setCopied] = useState(false);
  const [showQr, setShowQr] = useState(false);
  const [origin, setOrigin] = useState("");
  const [formattedOpenedAt, setFormattedOpenedAt] = useState<string | null>(null);

  useEffect(() => {
    setOrigin(window.location.origin);
    if (openedAt) {
      setFormattedOpenedAt(formatOpenedAt(openedAt));
    } else {
      setFormattedOpenedAt(null);
    }
  }, [openedAt]);

  const guestPath = `/i/${guestSlug}`;
  const guestUrl = origin ? `${origin}${guestPath}` : guestPath;
  const telegramShareUrl = `https://t.me/share/url?url=${encodeURIComponent(
    guestUrl
  )}&text=${encodeURIComponent("У меня для тебя есть один вопрос 💌")}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(guestUrl);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 2000);
    } catch {
      // Clipboard API may be unavailable in non-HTTPS contexts
    }
  };

  const handleRefresh = () => {
    startRefresh(() => {
      router.refresh();
    });
  };

  const isAccepted = status === "accepted";
  const isOpenedPending = openedAt !== null && !isAccepted;

  return (
    <div className="min-h-screen overflow-x-hidden bg-[#FAF7F2] text-[#4A352E]">
      {/* Quiet top bar */}
      <header className="sticky top-0 z-30 border-b border-[#E7E0D8]/90 bg-[#FAF7F2]/90 backdrop-blur-md">
        <div className="mx-auto flex h-13 max-w-4xl items-center justify-between px-4 sm:px-6">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-sans text-base font-semibold tracking-tight text-[#4A352E]"
          >
            <BrandLogo className="h-7 w-7" />
            <span translate="no">Svidanka</span>
          </Link>

          <Link
            href="/create"
            className="inline-flex items-center gap-1.5 font-sans text-sm font-medium text-[#85746E] transition-colors hover:text-[#3E2C26]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            Новое приглашение
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-8 sm:px-6 sm:py-10">
        {/* Header context */}
        <div className="mb-6 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div>
            <p className="font-sans text-xs font-medium text-[#85746E]">
              Личный дашборд автора
            </p>
            <h1 className="mt-1 font-serif text-2xl font-medium tracking-tight text-[#4A352E] sm:text-3xl">
              «{question}»
            </h1>
          </div>

          <button
            type="button"
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="inline-flex min-h-[42px] shrink-0 items-center justify-center gap-2 rounded-full border border-[#D6CDC2] bg-white px-4 py-2 font-sans text-sm font-medium text-[#4A352E] transition-colors hover:border-[#4A352E] disabled:opacity-60"
          >
            <RefreshCw
              className={`h-4 w-4 text-[#85746E] ${isRefreshing ? "animate-spin" : ""}`}
              aria-hidden="true"
            />
            {isRefreshing ? "Обновляем…" : "Обновить данные"}
          </button>
        </div>

        <div className="grid grid-cols-1 gap-5 md:grid-cols-12">
          {/* Main Status Card */}
          <section
            aria-label="Статус приглашения"
            className={`rounded-3xl border p-6 shadow-sm sm:p-8 md:col-span-8 ${
              isAccepted
                ? "border-[#16794C]/25 bg-white"
                : "border-[#E7E0D8] bg-white"
            }`}
          >
            <div className="inline-flex items-center gap-2 rounded-full bg-[#F3EDE4] px-3 py-1 font-sans text-xs font-medium text-[#85746E]">
              Статус ответа
            </div>

            {isAccepted ? (
              <div className="mt-4">
                <h2 className="font-serif text-2xl font-semibold tracking-tight text-[#16794C] sm:text-3xl">
                  🎉 Ура! Сказали «ДА!»
                </h2>
                <p className="mt-2 font-sans text-sm text-[#85746E]">
                  Приглашение принято. Вот что выбрали:
                </p>

                <div className="mt-6 grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div className="rounded-2xl border border-[#16794C]/20 bg-[#EAF7F0] p-4">
                    <div className="flex items-center gap-2 font-sans text-xs font-medium text-[#16794C]">
                      <Calendar className="h-4 w-4" aria-hidden="true" />
                      Выбранная дата
                    </div>
                    <p className="mt-1.5 font-serif text-xl font-semibold text-[#4A352E]">
                      {chosenDate || "Любое время"}
                    </p>
                  </div>

                  <div className="rounded-2xl border border-[#E7E0D8] bg-[#FAF7F2] p-4">
                    <div className="flex items-center gap-2 font-sans text-xs font-medium text-[#85746E]">
                      <Sparkles className="h-4 w-4 text-[#F25C4D]" aria-hidden="true" />
                      Вариант досуга
                    </div>
                    <p className="mt-1.5 font-serif text-xl font-semibold text-[#4A352E]">
                      {chosenActivity || "Без уточнения"}
                    </p>
                  </div>
                </div>
              </div>
            ) : isOpenedPending ? (
              <div className="mt-4">
                <h2 className="font-serif text-2xl font-semibold tracking-tight text-[#4A352E] sm:text-3xl">
                  👀 Ссылку открыли!
                </h2>
                <p className="mt-2 font-sans text-sm leading-relaxed text-[#85746E]">
                  Ответ пока ждут — гость уже посмотрел страницу, но ещё не нажал «Да».
                </p>
                {formattedOpenedAt && (
                  <p className="mt-4 inline-flex items-center gap-2 rounded-xl border border-[#E7E0D8] bg-[#FAF7F2] px-3.5 py-2 font-mono text-xs text-[#85746E]">
                    Открыто: {formattedOpenedAt}
                  </p>
                )}
              </div>
            ) : (
              <div className="mt-4">
                <h2 className="font-serif text-2xl font-semibold tracking-tight text-[#4A352E] sm:text-3xl">
                  ⏳ Ссылку ещё не открывали
                </h2>
                <p className="mt-2 font-sans text-sm leading-relaxed text-[#85746E]">
                  Как только гость перейдёт по ссылке, здесь появится время открытия, а потом — его ответ.
                </p>
              </div>
            )}
          </section>

          {/* No Attempts Counter Card */}
          <section
            aria-label="Счётчик попыток нажать Нет"
            className="flex flex-col justify-between rounded-3xl border border-[#E7E0D8] bg-white p-6 shadow-sm sm:p-7 md:col-span-4"
          >
            <div>
              <p className="font-sans text-xs font-medium text-[#85746E]">
                Попыток нажать «Нет»
              </p>
              <p
                className="mt-3 font-serif text-5xl font-semibold tabular-nums tracking-tight text-[#F25C4D]"
                data-testid="no-attempts-count"
              >
                {noAttempts}
              </p>
            </div>

            <p className="mt-5 rounded-2xl bg-[#FFF0EC] px-3.5 py-2.5 font-sans text-sm font-medium text-[#E8543E]">
              {getNoAttemptsCaption(noAttempts)}
            </p>
          </section>
        </div>

        {/* Control Block */}
        <section
          aria-label="Управление и ссылка для гостя"
          className="mt-5 rounded-3xl border border-[#E7E0D8] bg-white p-6 shadow-sm sm:p-7"
        >
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="font-sans text-xs font-semibold text-[#85746E]">
                Ссылка для гостя
              </p>
              <p
                className="mt-1 break-all font-mono text-sm text-[#4A352E]"
                data-testid="dashboard-guest-link"
              >
                {guestUrl}
              </p>
            </div>

            <div className="flex flex-wrap gap-2.5 shrink-0">
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border border-[#D6CDC2] bg-white px-4 font-sans text-sm font-medium text-[#4A352E] transition-colors hover:border-[#4A352E]"
              >
                {copied ? (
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
                className="inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full bg-[#F25C4D] px-4 font-sans text-sm font-medium text-white shadow-sm shadow-[#F25C4D]/25 transition-colors hover:bg-[#E8543E]"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                Отправить в Telegram
              </a>

              <button
                type="button"
                onClick={() => setShowQr((prev) => !prev)}
                aria-expanded={showQr}
                data-testid="toggle-heart-qr"
                className={`inline-flex min-h-[40px] items-center justify-center gap-1.5 rounded-full border px-4 font-sans text-sm font-medium transition-colors ${
                  showQr
                    ? "border-[#E84C3D] bg-[#FFF0EC] text-[#E84C3D]"
                    : "border-[#D6CDC2] bg-white text-[#4A352E] hover:border-[#4A352E]"
                }`}
              >
                QR-сердечко 💌
              </button>
            </div>
          </div>

          {showQr && (
            <HeartQrCard
              url={guestUrl}
              fileName={`svidanka-${guestSlug}-qr.png`}
            />
          )}

          <div className="mt-5 flex items-start gap-3 rounded-2xl border border-[#F25C4D]/30 bg-[#FFF0EC] p-4">
            <Bookmark
              className="mt-0.5 h-5 w-5 shrink-0 text-[#E8543E]"
              strokeWidth={2}
              aria-hidden="true"
            />
            <p className="font-sans text-sm leading-snug text-[#4A352E]">
              Сохрани адрес этой страницы в Избранное — это твой единственный ключ к отчёту.
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
