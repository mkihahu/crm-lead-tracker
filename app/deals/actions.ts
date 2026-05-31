"use server";

import { revalidatePath } from "next/cache";
import { isDealStage } from "@/lib/deals";
import { prisma } from "@/lib/prisma";
import { requireSession } from "@/lib/session";

export async function updateDealStage(id: string, stage: string) {
  await requireSession();

  if (!isDealStage(stage)) {
    throw new Error("Invalid deal stage.");
  }

  await prisma.deal.update({
    where: { id },
    data: { stage },
  });

  revalidatePath("/deals");
}
