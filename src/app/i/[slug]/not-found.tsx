import Link from "next/link";
import { HeartOff } from "lucide-react";

export default function GuestInvitationNotFound() {
  return (
    <div className="flex min-h-dvh flex-col items-center justify-center bg-[var(--bg)] px-4 py-12 text-center text-[var(--ink)]">
      <div className="w-full max-w-md rounded-3xl border border-[var(--border)] bg-[var(--surface)] p-8 shadow-sm">
        <div className="mx-auto mb-4 inline-flex h-14 w-14 items-center justify-center rounded-2xl bg-[var(--accent-soft)] text-[var(--accent)]">
          <HeartOff className="h-7 w-7" aria-hidden="true" />
        </div>
        <h1 className="font-serif text-2xl font-semibold text-[var(--ink)] sm:text-3xl">
          Приглашение не найдено
        </h1>
        <p className="mt-2 font-sans text-sm text-[var(--ink-secondary)]">
          Возможно, ссылка устарела или в ней опечатка.
        </p>
        <Link
          href="/create"
          className="mt-6 inline-flex min-h-[44px] items-center justify-center rounded-full bg-[var(--accent)] px-6 py-2.5 font-sans text-sm font-medium text-white transition-colors hover:bg-[var(--accent-hover)]"
        >
          Создать своё приглашение
        </Link>
      </div>
    </div>
  );
}
