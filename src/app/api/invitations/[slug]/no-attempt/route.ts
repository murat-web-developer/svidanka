import { db } from "@/prisma/db";
import { checkSameOrigin, rateLimit } from "@/lib/api-guard";
import { slugParamSchema } from "@/lib/invitation";

export async function POST(
  request: Request,
  context: { params: Promise<{ slug: string }> },
) {
  const originError = checkSameOrigin(request);
  if (originError) return originError;

  const { slug } = await context.params;
  if (!slugParamSchema.safeParse(slug).success) {
    return Response.json({ error: "Некорректный код приглашения" }, { status: 400 });
  }

  const slugLimitError = rateLimit(request, `no:${slug}`, 30, 60_000);
  if (slugLimitError) return slugLimitError;

  const globalLimitError = rateLimit(request, "no:global", 60, 60_000);
  if (globalLimitError) return globalLimitError;

  try {
    const result = await db.transaction(async (tx) => {
      const existing = await tx.orm.public.Invitation.where({ guestSlug: slug })
        .forUpdate()
        .first();
      if (!existing) return null;

      if (existing.status === "accepted" || existing.noAttempts >= 1000) {
        return existing;
      }

      return tx.orm.public.Invitation.where({ id: existing.id }).update({
        noAttempts: existing.noAttempts + 1,
      });
    });

    if (!result) {
      return Response.json({ error: "Приглашение не найдено" }, { status: 404 });
    }

    return Response.json({ ok: true, noAttempts: result.noAttempts });
  } catch (err) {
    console.error("POST /api/invitations/[slug]/no-attempt failed:", err);
    return Response.json({ error: "Не удалось обновить счётчик" }, { status: 500 });
  }
}
