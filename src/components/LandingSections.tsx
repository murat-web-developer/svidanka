"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowRight, ChevronDown } from "lucide-react";
import { BrandLogo } from "./BrandLogo";

const HOW_IT_WORKS_STEPS = [
  {
    step: "01",
    title: "Собери открытку за 30 секунд",
    desc: "Напиши свой вопрос, выбери стикер и отметь три удобных дня. Остаётся скопировать готовую ссылку.",
  },
  {
    step: "02",
    title: "Отправь в чат и сними неловкость",
    desc: "Человек открывает карточку в переписке, улыбается и пытается поймать ускользающую кнопку вместо сухого «Пойдём погуляем?».",
  },
  {
    step: "03",
    title: "Получи готовый план встречи",
    desc: "После «Да» гость выбирает день и вайб на вечер, а ты сразу видишь его ответ на своей странице.",
  },
];

const FAQ_ITEMS = [
  {
    id: "recipient-experience",
    question: "Поймёт ли человек, что нужно делать?",
    answer:
      "Да, открытка считывается с первого взгляда. В чате открывается живая карточка с вопросом, стикером и двумя кнопками — ничего скачивать или устанавливать не нужно.",
  },
  {
    id: "no-button",
    question: "А что случится, если всё-таки нажать на «Нет»?",
    answer:
      "Выбранный тобой сценарий сразу сработает: кнопка отпрыгнет в сторону и начнёт отшучиваться, уменьшится или окружит себя кнопками «Да».",
  },
  {
    id: "know-answer",
    question: "Как я узнаю, что мне ответили и какой день выбрали?",
    answer:
      "Вместе со ссылкой для гостя ты получаешь вторую — личную. Открой её в любой момент, чтобы увидеть выбранную дату, формат встречи и сколько раз пытались нажать «Нет».",
  },
  {
    id: "friends-or-date",
    question: "Это только для свиданий или подойдёт и друзьям?",
    answer:
      "Для чего угодно. Можно позвать на кофе или романтический ужин, а можно закинуть ссылку другу с предложением пойти в кино или зарубиться в катку.",
  },
];

export function LandingSections() {
  const [openFaqId, setOpenFaqId] = useState<string | null>(FAQ_ITEMS[0].id);

  const toggleFaq = (id: string) => {
    setOpenFaqId((prev) => (prev === id ? null : id));
  };

  return (
    <>
      {/* 1. Как это работает */}
      <section
        id="how-it-works"
        className="relative z-20 scroll-mt-16 border-b border-[#E7E0D8] bg-[#F3EDE4]/75 py-20 sm:py-28"
      >
        <div className="mx-auto max-w-6xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-display text-[28px] font-normal leading-[1.12] tracking-tight text-[#4A352E] text-balance sm:text-[36px]">
              Как одна ссылка превращает переписку{" "}
              <span className="text-[#FF6B5B]">в{"\u00A0"}готовую встречу</span>
            </h2>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:mt-12 md:grid-cols-3">
            {HOW_IT_WORKS_STEPS.map((item) => (
              <article
                key={item.step}
                className="flex flex-col justify-between rounded-2xl border border-[#E7E0D8] bg-white p-6 transition-[transform,border-color] duration-200 hover:-translate-y-0.5 hover:border-[#D6CDC2]"
              >
                <div>
                  <span className="inline-flex h-8 items-center rounded-lg bg-[#FFF0EC] px-2.5 font-mono text-xs font-semibold text-[#E8543E] tabular-nums">
                    {item.step}
                  </span>
                  <h3 className="mt-4 font-sans text-lg font-semibold tracking-tight text-[#4A352E]">
                    {item.title}
                  </h3>
                  <p className="mt-2 font-sans text-[15px] leading-relaxed text-[#85746E]">
                    {item.desc}
                  </p>
                </div>
              </article>
            ))}
          </div>
        </div>
      </section>

      {/* 2. Компактный FAQ */}
      <section
        id="faq"
        className="scroll-mt-16 border-b border-[#E7E0D8] bg-[#FAF7F2] py-20 sm:py-28"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <h2 className="font-display text-[28px] font-normal leading-[1.12] tracking-tight text-[#4A352E] text-balance sm:text-[36px]">
              Что важно знать перед отправкой
            </h2>
          </div>

          <div className="mt-10 space-y-4 sm:mt-12">
            {FAQ_ITEMS.map((item) => {
              const isOpen = openFaqId === item.id;
              const panelId = `faq-panel-${item.id}`;
              const buttonId = `faq-button-${item.id}`;

              return (
                <div
                  key={item.id}
                  className="overflow-hidden rounded-2xl border border-[#E7E0D8] bg-white transition-colors hover:border-[#D6CDC2]"
                >
                  <h3>
                    <button
                      id={buttonId}
                      type="button"
                      aria-expanded={isOpen}
                      aria-controls={panelId}
                      onClick={() => toggleFaq(item.id)}
                      className="flex w-full items-center justify-between gap-4 px-5 py-4 text-left font-sans text-base font-semibold text-[#4A352E] transition-colors hover:bg-[#FAF7F2]/60 focus-visible:outline-2 focus-visible:outline-offset-[-2px] focus-visible:outline-[#F25C4D] sm:px-6 sm:py-5"
                    >
                      <span>{item.question}</span>
                      <ChevronDown
                        className={`h-5 w-5 shrink-0 text-[#85746E] transition-transform duration-200 ${
                          isOpen ? "rotate-180 text-[#F25C4D]" : ""
                        }`}
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </button>
                  </h3>

                  {isOpen && (
                    <div
                      id={panelId}
                      role="region"
                      aria-labelledby={buttonId}
                      className="border-t border-[#E7E0D8]/70 px-5 pt-3 pb-5 font-sans text-[15px] leading-relaxed text-[#85746E] sm:px-6"
                    >
                      {item.answer}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* 3. Footer */}
      <footer className="bg-[#FAF7F2] py-12 sm:py-16">
        <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
          <div className="flex flex-col gap-1.5">
            <Link
              href="/"
              className="inline-flex w-fit items-center gap-2 font-sans text-base font-semibold tracking-tight text-[#4A352E]"
            >
              <BrandLogo className="h-7 w-7" />
              <span translate="no">Svidanka</span>
            </Link>
            <p className="font-sans text-xs text-[#85746E]">
              Интерактивные приглашения для переписок
            </p>
          </div>

          <nav
            aria-label="Ссылки в подвале"
            className="flex flex-wrap items-center gap-x-6 gap-y-2 font-sans text-sm text-[#85746E]"
          >
            <a href="#how-it-works" className="whitespace-nowrap transition-colors hover:text-[#4A352E]">
              Как это работает
            </a>
            <a href="#faq" className="whitespace-nowrap transition-colors hover:text-[#4A352E]">
              Вопросы
            </a>
            <Link href="/terms" className="whitespace-nowrap transition-colors hover:text-[#4A352E]">
              Правила пользования
            </Link>
          </nav>

          <div className="shrink-0">
            <Link
              href="/create"
              className="inline-flex h-10 items-center justify-center gap-2 whitespace-nowrap rounded-full bg-[#4A352E] px-5 font-sans text-sm font-medium text-white transition-[background-color,transform] duration-200 hover:-translate-y-0.5 hover:bg-[#3E2C26] active:translate-y-0 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#4A352E]"
            >
              Создать приглашение
              <ArrowRight className="h-4 w-4" strokeWidth={2} aria-hidden="true" />
            </Link>
          </div>
        </div>
      </footer>
    </>
  );
}
