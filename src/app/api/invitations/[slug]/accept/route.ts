import { db } from "@/prisma/db";
import { checkSameOrigin, rateLimit } from "@/lib/api-guard";
import { acceptInvitationSchema, slugParamSchema } from "@/lib/invitation";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const originError = checkSameOrigin(request);
  if (originError) return originError;

  const limitError = rateLimit(request, "accept", 20, 60_000);
  if (limitError) return limitError;

  const { slug } = await context.params;
  if (!slugParamSchema.safeParse(slug).success) {
    return Response.json({ error: "Некорректный код приглашения" }, { status: 400 });
  }

  let body: unknown = {};
  try {
    body = await request.json();
  } catch {
    return Response.json({ error: "Некорректный JSON" }, { status: 400 });
  }

  const parsed = acceptInvitationSchema.safeParse(body);
  if (!parsed.success) {
    return Response.json({ error: "Некорректные данные" }, { status: 400 });
  }

  const chosenDate = parsed.data.chosenDate || null;
  const chosenActivity = parsed.data.chosenActivity || null;

  try {
    const result = await db.transaction(async (tx) => {
      const existing = await tx.orm.public.Invitation.where({ guestSlug: slug })
        .forUpdate()
        .first();
      if (!existing) return null;

      // Idempotent lock: once accepted, preserve the original guest choice.
      if (existing.status === "accepted") {
        return { record: existing, alreadyAccepted: true };
      }

      const updated = await tx.orm.public.Invitation.where({ id: existing.id }).update({
        status: "accepted",
        chosenDate,
        chosenActivity,
      });
      return { record: updated, alreadyAccepted: false };
    });

    if (!result || !result.record) {
      return Response.json({ error: "Приглашение не найдено" }, { status: 404 });
    }

    return Response.json({
      ok: true,
      alreadyAccepted: result.alreadyAccepted,
      status: result.record.status,
      chosenDate: result.record.chosenDate,
      chosenActivity: result.record.chosenActivity,
    });
  } catch (err) {
    console.error("POST /api/invitations/[slug]/accept failed:", err);
    return Response.json({ error: "Не удалось сохранить ответ" }, { status: 500 });
  }
}
