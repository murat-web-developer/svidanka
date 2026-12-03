import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { db } from "@/prisma/db";
import { slugParamSchema } from "@/lib/invitation";
import { DashboardClient } from "@/components/DashboardClient";

export const instant = false;

export const metadata: Metadata = {
  title: "Личный дашборд — Svidanka",
  robots: {
    index: false,
    follow: false,
  },
};

export default async function AdminDashboardPage({
  params,
}: {
  params: Promise<{ adminToken: string }>;
}) {
  const { adminToken } = await params;
  if (!slugParamSchema.safeParse(adminToken).success) {
    notFound();
  }

  const invitation = await db.orm.public.Invitation.where({ adminToken }).first();
  if (!invitation) {
    notFound();
  }

  return (
    <DashboardClient
      guestSlug={invitation.guestSlug}
      question={invitation.question}
      status={invitation.status}
      openedAt={invitation.openedAt ? invitation.openedAt.toISOString() : null}
      noAttempts={invitation.noAttempts}
      chosenDate={invitation.chosenDate}
      chosenActivity={invitation.chosenActivity}
    />
  );
}
