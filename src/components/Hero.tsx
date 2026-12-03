"use client";

import { useRef, useState } from "react";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { SmartphoneDemo } from "./SmartphoneDemo";

export function Hero() {
  const demoContainerRef = useRef<HTMLDivElement>(null);
  const [resetSignal] = useState(0);

  return (
    <div className="relative flex flex-col overflow-x-hidden bg-[#FAF7F2] text-[#2E221F]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-full focus:bg-[#2E221F] focus:px-4 focus:py-2 focus:text-sm focus:font-medium focus:text-white"
      >
        Перейти к содержимому
      </a>

      {/* Quiet top bar */}
      <header className="sticky top-0 z-30 w-full border-b border-[#E7E0D8]/90 bg-[#FAF7F2]/90 backdrop-blur-md">
        <div className="mx-auto flex h-12 max-w-6xl items-center justify-between px-4 sm:h-14 sm:px-6 lg:px-8">
          <Link
            href="/"
            className="inline-flex items-center gap-2 font-sans text-base font-semibold tracking-tight text-[#2E221F] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D]"
          >
            <span
              className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#F25C4D] font-mono text-xs font-semibold text-white"
              aria-hidden="true"
            >
              S
            </span>
            <span translate="no">Svidanka</span>
          </Link>

          <nav aria-label="Основная навигация" className="flex items-center gap-5 font-sans sm:gap-6">
            <a
              href="#how-it-works"
              className="hidden text-sm font-medium text-[#6B5B56] transition-colors hover:text-[#2E221F] md:inline-block"
            >
              Как это работает
            </a>
            <a
              href="#faq"
              className="hidden text-sm font-medium text-[#6B5B56] transition-colors hover:text-[#2E221F] md:inline-block"
            >
              Вопросы
            </a>
            <Link
              href="/create"
              className="inline-flex h-9 items-center justify-center rounded-full bg-[#2E221F] px-4 text-sm font-medium text-white transition-colors hover:bg-[#6B5B56] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#2E221F]"
            >
              Создать
            </Link>
          </nav>
        </div>
      </header>

      {/* Main Hero */}
      <section
        id="main-content"
        className="relative z-10 flex items-center overflow-hidden border-b border-[#E7E0D8] py-4 sm:py-6 lg:min-h-[calc(100svh-56px)] lg:py-4"
      >
        <div className="mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-5 sm:gap-8 lg:grid-cols-12 lg:gap-12">
            {/* Left column: H1, short subtitle, primary CTA */}
            <div className="lg:col-span-7">
              <h1 className="font-display text-3xl font-normal leading-[1.08] tracking-tight text-[#2E221F] text-balance sm:text-4xl lg:text-[54px]">
                Приглашение в чат, где кнопку «Нет»{" "}
                <span className="text-[#FF6B5B]">невозможно нажать</span>
              </h1>

              <p className="mt-3 max-w-xl font-sans text-sm leading-snug text-[#6B5B56] sm:mt-5 sm:text-base sm:leading-relaxed lg:text-[17px]">
                30 секунд на сборку без регистрации. Кидаешь ссылку в чат — получаешь выбранное время и счётчик попыток нажать «Нет».
              </p>

              <div className="mt-4 font-sans sm:mt-7">
                <Link
                  href="/create"
                  data-testid="hero-create-btn"
                  className="inline-flex h-11 w-full items-center justify-center gap-2 rounded-full bg-[#F25C4D] px-6 text-sm font-medium text-white shadow-sm transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#E8543E] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#F25C4D] sm:h-12 sm:w-auto sm:px-7 sm:text-[15px] lg:h-13 lg:px-8 lg:text-base"
                >
                  Создать приглашение
                  <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
                </Link>
              </div>
            </div>

            {/* Right column: tall live interactive iPhone */}
            <div
              ref={demoContainerRef}
              className="relative flex justify-center lg:col-span-5 lg:items-center lg:scale-[1.06] [@media(min-width:1024px)_and_(max-height:780px)]:scale-[0.94]"
            >
              <SmartphoneDemo resetSignal={resetSignal} />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
