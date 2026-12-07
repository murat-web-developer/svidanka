import Link from "next/link";
import { KeyRound } from "lucide-react";

export default function DashboardNotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[#FAF7F2] px-4 py-12 text-center text-[#4A352E]">
      <div className="w-full max-w-md rounded-3xl border border-[#E7E0D8] bg-white p-8 shadow-sm">
        <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[#FFF0EC] text-[#E8543E]">
          <KeyRound className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-2xl font-semibold text-[#4A352E] sm:text-3xl">
          Дашборд не найден
        </h1>
        <p className="mt-2 font-sans text-sm text-[#85746E]">
          Возможно, ссылка неверная или приглашение ещё не создано.
        </p>
        <Link
          href="/create"
          className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[#F25C4D] px-6 py-2.5 font-sans text-sm font-medium text-white transition-colors hover:bg-[#E8543E]"
        >
          Создать новое приглашение
        </Link>
      </div>
    </div>
  );
}
