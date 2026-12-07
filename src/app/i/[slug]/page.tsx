import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/prisma/db";
import {
  DEFAULT_CONFIRM_YES_LABEL,
  DEFAULT_FINAL_DESCRIPTION,
  DEFAULT_FINAL_TITLE,
  INTRO_TYPES,
  type IntroType,
  INVITATION_THEMES,
  type InvitationTheme,
  isSafeStickerUrl,
  NO_BEHAVIORS,
  type NoBehavior,
  slugParamSchema,
} from "@/lib/invitation";
import { GuestInvitation } from "@/components/GuestInvitation";

export const instant = false;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  await params;
  return {
    title: "💌 Тебе пришло приглашение!",
    description: "Открой, чтобы посмотреть вопрос и ответить за 5 секунд.",
    openGraph: {
      title: "💌 Тебе пришло приглашение!",
      description: "Открой, чтобы посмотреть вопрос и ответить за 5 секунд.",
      type: "website",
    },
    robots: {
      index: false,
      follow: false,
    },
  };
}

function toStringArray(value: unknown): string[] {
  if (!Array.isArray(value)) return [];
  return value.filter((item): item is string => typeof item === "string" && item.trim().length > 0);
}

function toTheme(value: string): InvitationTheme {
  return INVITATION_THEMES.includes(value as InvitationTheme)
    ? (value as InvitationTheme)
    : "classic";
}

function toNoBehavior(value: string): NoBehavior {
  return NO_BEHAVIORS.includes(value as NoBehavior)
    ? (value as NoBehavior)
    : "runaway";
}

function toIntroType(value: string): IntroType {
  return INTRO_TYPES.includes(value as IntroType)
    ? (value as IntroType)
    : "none";
}

export default async function GuestInvitationPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  if (!slugParamSchema.safeParse(slug).success) {
    notFound();
  }

  const invitation = await db.orm.public.Invitation.where({ guestSlug: slug }).first();
  if (!invitation) {
    notFound();
  }

  if (invitation.openedAt === null) {
    await db.orm.public.Invitation.where({ id: invitation.id }).update({
      openedAt: new Date(),
    });
  }

  const safeStickerUrl =
    invitation.stickerUrl && isSafeStickerUrl(invitation.stickerUrl)
      ? invitation.stickerUrl
      : null;
  const safeConfirmStickerUrl =
    invitation.confirmStickerUrl && isSafeStickerUrl(invitation.confirmStickerUrl)
      ? invitation.confirmStickerUrl
      : null;
  const safeDateStickerUrl =
    invitation.dateStickerUrl === undefined
      ? "/stickers/yes.gif"
      : invitation.dateStickerUrl && isSafeStickerUrl(invitation.dateStickerUrl)
        ? invitation.dateStickerUrl
        : null;
  const safeActivityStickerUrl =
    invitation.activityStickerUrl === undefined
      ? "/stickers/chill.gif"
      : invitation.activityStickerUrl && isSafeStickerUrl(invitation.activityStickerUrl)
        ? invitation.activityStickerUrl
        : null;

  return (
    <GuestInvitation
      slug={invitation.guestSlug}
      question={invitation.question}
      introType={toIntroType(invitation.introType)}
      yesLabel={invitation.yesLabel}
      noLabel={invitation.noLabel}
      confirmText={invitation.confirmText}
      confirmYesLabel={invitation.confirmYesLabel || DEFAULT_CONFIRM_YES_LABEL}
      confirmStickerUrl={safeConfirmStickerUrl}
      dateStickerUrl={safeDateStickerUrl}
      activityStickerUrl={safeActivityStickerUrl}
      theme={toTheme(invitation.theme)}
      noBehavior={toNoBehavior(invitation.noBehavior)}
      stickerUrl={safeStickerUrl}
      dateOptions={toStringArray(invitation.dateOptions)}
      activityOptions={toStringArray(invitation.activityOptions)}
      finalTitle={invitation.finalTitle || DEFAULT_FINAL_TITLE}
      finalDescription={invitation.finalDescription || DEFAULT_FINAL_DESCRIPTION}
      initialStatus={invitation.status}
      initialChosenDate={invitation.chosenDate}
      initialChosenActivity={invitation.chosenActivity}
    />
  );
}
