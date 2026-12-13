import { nanoid } from "nanoid";
import { db } from "@/prisma/db";
import {
  buildDeviceCookieHeader,
  checkSameOrigin,
  DAILY_CREATION_LIMIT,
  DAY_MS,
  getClientIp,
  parseDeviceCookie,
  rateLimit,
  sha256,
} from "@/lib/api-guard";
import { createInvitationSchema, isSafeStickerUrl } from "@/lib/invitation";

export async function POST(request: Request) {
  const originError = checkSameOrigin(request);
  if (originError) return originError;

  const limitError = rateLimit(request, "create", 12, 60_000);
  if (limitError) return limitError;

  const existingDeviceId = parseDeviceCookie(request);
  const deviceId = existingDeviceId ?? nanoid(21);
  const jsonWithCookie = (data: unknown, init?: ResponseInit) => {
    const headers = new Headers(init?.headers);
    if (!existingDeviceId) {
      headers.append("Set-Cookie", buildDeviceCookieHeader(deviceId));
    }
    return Response.json(data, { ...init, headers });
  };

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

  const ipHash = sha256(getClientIp(request));
  const deviceHash = sha256(deviceId);
  const since = new Date(Date.now() - DAY_MS);

  try {
    const [ipAgg, deviceAgg] = await Promise.all([
      db.orm.public.CreationLimit.where({ ipHash })
        .where((r) => r.createdAt.gte(since))
        .aggregate(({ count }) => ({ total: count() })),
      db.orm.public.CreationLimit.where({ deviceHash })
        .where((r) => r.createdAt.gte(since))
        .aggregate(({ count }) => ({ total: count() })),
    ]);

    if (ipAgg.total >= DAILY_CREATION_LIMIT || deviceAgg.total >= DAILY_CREATION_LIMIT) {
      return jsonWithCookie(
        { error: "Лимит на сегодня исчерпан (максимум 3 открытки в день). Приходи завтра!" },
        { status: 429 },
      );
    }

    await db.transaction(async (tx) => {
      await tx.orm.public.Invitation.create({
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

      await tx.orm.public.CreationLimit.create({
        ipHash,
        deviceHash,
      });
    });

    return jsonWithCookie({ guestSlug, adminToken }, { status: 201 });
  } catch (err) {
    console.error("POST /api/invitations failed:", err);
    return jsonWithCookie(
      { error: "Не удалось сохранить приглашение" },
      { status: 500 },
    );
  }
}
