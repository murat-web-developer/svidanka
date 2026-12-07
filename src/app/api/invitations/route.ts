import { nanoid } from "nanoid";
import { db } from "@/prisma/db";
import { checkSameOrigin, rateLimit } from "@/lib/api-guard";
import { createInvitationSchema, isSafeStickerUrl } from "@/lib/invitation";

export async function POST(request: Request) {
  const originError = checkSameOrigin(request);
  if (originError) return originError;

  const limitError = rateLimit(request, "create", 12, 60_000);
  if (limitError) return limitError;

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  const parsed = createInvitationSchema.safeParse(body);
  if (!parsed.success) {
    const message = parsed.error.issues[0]?.message ?? "Некорректные данные";
    return Response.json({ error: message }, { status: 400 });
  }

  const guestSlug = nanoid(10);
  const adminToken = nanoid(16);
  const {
    question,
    introType,
    yesLabel,
    noLabel,
    confirmText,
    confirmYesLabel,
    confirmStickerUrl,
    dateStickerUrl,
    activityStickerUrl,
    dateOptions,
    activityOptions,
    noBehavior,
    theme,
    stickerUrl,
    finalTitle,
    finalDescription,
  } = parsed.data;
  const normalizeOptionalSticker = (val: string | null | undefined, fallback: string | null) =>
    val === undefined ? fallback : val && val.trim().length > 0 ? val.trim() : null;

  const normalizedStickerUrl = normalizeOptionalSticker(stickerUrl, null);
  const normalizedConfirmStickerUrl = normalizeOptionalSticker(confirmStickerUrl, normalizedStickerUrl);
  const normalizedDateStickerUrl = normalizeOptionalSticker(dateStickerUrl, "/stickers/yes.gif");
  const normalizedActivityStickerUrl = normalizeOptionalSticker(activityStickerUrl, "/stickers/chill.gif");

  if (
    [
      normalizedStickerUrl,
      normalizedConfirmStickerUrl,
      normalizedDateStickerUrl,
      normalizedActivityStickerUrl,
    ].some((url) => url !== null && !isSafeStickerUrl(url))
  ) {
    return Response.json(
      { error: "Стикер может быть только null или локальным путём из /stickers/" },
      { status: 400 },
    );
  }

  const normalizedConfirmText =
    confirmText && confirmText.trim().length > 0 ? confirmText.trim() : null;

  try {
    await db.orm.public.Invitation.create({
      guestSlug,
      adminToken,
      question,
      theme,
      introType,
      yesLabel,
      noLabel,
      confirmText: normalizedConfirmText,
      confirmYesLabel,
      confirmStickerUrl: normalizedConfirmStickerUrl,
      dateStickerUrl: normalizedDateStickerUrl,
      activityStickerUrl: normalizedActivityStickerUrl,
      noBehavior,
      stickerUrl: normalizedStickerUrl,
      dateOptions,
      activityOptions,
      finalTitle,
      finalDescription,
    });

    return Response.json({ guestSlug, adminToken }, { status: 201 });
  } catch (err) {
    console.error("POST /api/invitations failed:", err);
    return Response.json(
      { error: "Не удалось сохранить приглашение" },
      { status: 500 },
    );
  }
}
