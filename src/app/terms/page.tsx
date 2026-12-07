import type { Metadata } from "next";
import Link from "next/link";
import { ArrowLeft } from "lucide-react";
import { BrandLogo } from "@/components/BrandLogo";

export const metadata: Metadata = {
  title: "Правила пользования — Svidanka",
  description:
    "Правила пользования бесплатным некоммерческим open-source сервисом интерактивных онлайн-приглашений Svidanka.",
};

export default function TermsPage() {
  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#4A352E]">
      {/* Top bar */}
      <header className="sticky top-0 z-30 border-b border-[#E7E0D8]/90 bg-[#FAF7F2]/90 backdrop-blur-md">
        <div className="mx-auto flex h-14 max-w-4xl items-center justify-between px-4 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-sans text-base font-semibold tracking-tight text-[#4A352E]"
          >
            <BrandLogo className="h-7 w-7" />
            <span translate="no">Svidanka</span>
          </Link>

          <Link
            href="/"
            className="inline-flex items-center gap-1.5 rounded-full border border-[#E7E0D8] bg-white px-3.5 py-1.5 font-sans text-sm font-medium text-[#4A352E] transition-colors hover:border-[#D6CDC2] hover:bg-[#F3EDE4]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            На главную
          </Link>
        </div>
      </header>

      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 sm:py-14 lg:px-8">
        <div className="max-w-2xl">
          <span className="inline-flex items-center rounded-lg bg-[#FFF0EC] px-2.5 py-1 font-mono text-xs font-semibold text-[#E8543E]">
            OPEN-SOURCE · MIT
          </span>
          <h1 className="mt-3 font-display text-[28px] font-normal leading-[1.12] tracking-tight text-[#4A352E] sm:text-[36px]">
            Правила пользования
          </h1>
          <p className="mt-2.5 font-sans text-[15px] leading-relaxed text-[#85746E]">
            Условия использования сервиса интерактивных онлайн-приглашений{" "}
            <span translate="no">Svidanka</span>.
          </p>
        </div>

        <article className="mt-8 divide-y divide-[#E7E0D8] rounded-3xl border border-[#E7E0D8] bg-white px-6 py-2 shadow-[0_8px_30px_rgba(74,53,46,0.04)] sm:px-10 sm:py-4">
          {/* 1. О сервисе */}
          <section className="py-6 sm:py-7">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-[#FFF0EC] px-2 font-mono text-xs font-semibold text-[#E8543E] tabular-nums">
                1
              </span>
              <h2 className="font-sans text-lg font-semibold tracking-tight text-[#4A352E]">
                О сервисе
              </h2>
            </div>
            <p className="mt-3 font-sans text-[15px] leading-relaxed text-[#85746E]">
              <span translate="no">Svidanka</span> — бесплатный некоммерческий open-source сервис
              для создания интерактивных онлайн-приглашений без регистрации. Исходный код открыт
              под лицензией MIT.
            </p>
          </section>

          {/* 2. Приватность и данные */}
          <section className="py-6 sm:py-7">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-[#FFF0EC] px-2 font-mono text-xs font-semibold text-[#E8543E] tabular-nums">
                2
              </span>
              <h2 className="font-sans text-lg font-semibold tracking-tight text-[#4A352E]">
                Приватность и данные
              </h2>
            </div>
            <ul className="mt-3 space-y-2.5 pl-5 font-sans text-[15px] leading-relaxed text-[#85746E] list-disc marker:text-[#F25C4D]">
              <li>
                Сервис не запрашивает, не собирает и не хранит персональные данные (имена, телефоны,
                почту, аккаунты) и не использует рекламные или аналитические cookie.
              </li>
              <li>
                Страницы приглашений и отчётов закрыты от индексации поисковыми системами (
                <code className="rounded bg-[#F3EDE4] px-1.5 py-0.5 font-mono text-[13px] text-[#4A352E]">
                  noindex, nofollow
                </code>
                ).
              </li>
              <li>
                Пользователям запрещено указывать в тексте приглашений свои или чужие персональные
                данные (ФИО, номера телефонов, адреса, ссылки на личные профили).
              </li>
            </ul>
          </section>

          {/* 3. Ответственность за содержание */}
          <section className="py-6 sm:py-7">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-[#FFF0EC] px-2 font-mono text-xs font-semibold text-[#E8543E] tabular-nums">
                3
              </span>
              <h2 className="font-sans text-lg font-semibold tracking-tight text-[#4A352E]">
                Ответственность за содержание
              </h2>
            </div>
            <ul className="mt-3 space-y-2.5 pl-5 font-sans text-[15px] leading-relaxed text-[#85746E] list-disc marker:text-[#F25C4D]">
              <li>Весь текст внутри приглашения создаётся пользователем самостоятельно.</li>
              <li>
                Запрещается использовать сервис для оскорблений, травли, угроз, спама и
                распространения информации, нарушающей закон.
              </li>
              <li>
                Сервис работает полностью автоматически и без предварительной модерации. Всю
                ответственность за содержание созданной страницы несёт исключительно пользователь,
                который её сформировал.
              </li>
            </ul>
          </section>

          {/* 4. Использование «как есть» (AS IS) */}
          <section className="py-6 sm:py-7">
            <div className="flex items-center gap-3">
              <span className="inline-flex h-7 min-w-7 items-center justify-center rounded-lg bg-[#FFF0EC] px-2 font-mono text-xs font-semibold text-[#E8543E] tabular-nums">
                4
              </span>
              <h2 className="font-sans text-lg font-semibold tracking-tight text-[#4A352E]">
                Использование «как есть» (AS IS)
              </h2>
            </div>
            <p className="mt-3 font-sans text-[15px] leading-relaxed text-[#85746E]">
              Сервис предоставляется безвозмездно, по принципу «как есть», без гарантий
              бесперебойной работы, сохранности ссылок и технической поддержки.
            </p>
          </section>
        </article>

        <div className="mt-8 flex items-center justify-between gap-4">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-[#E7E0D8] bg-white px-5 py-2.5 font-sans text-sm font-medium text-[#4A352E] transition-colors hover:border-[#D6CDC2] hover:bg-[#F3EDE4]/60 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D]"
          >
            <ArrowLeft className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
            На главную
          </Link>

          <Link
            href="/create"
            className="inline-flex h-10 items-center justify-center rounded-full bg-[#4A352E] px-5 font-sans text-sm font-medium text-white transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#3E2C26] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A352E]"
          >
            Создать приглашение
          </Link>
        </div>
      </main>
    </div>
  );
}
