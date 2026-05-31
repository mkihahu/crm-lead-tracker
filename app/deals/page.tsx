import { DealsWorkspace } from "@/components/deals-workspace";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "Deals | Josmart CRM",
};

export const dynamic = "force-dynamic";

export default async function DealsPage() {
  const [deals, contactCount] = await Promise.all([
    prisma.deal.findMany({
      orderBy: [{ updatedAt: "desc" }, { title: "asc" }],
    }),
    prisma.contact.count(),
  ]);

  return (
    <DealsWorkspace
      contactCount={contactCount}
      deals={deals.map((deal) => ({
        ...deal,
        createdAt: deal.createdAt.toISOString(),
        updatedAt: deal.updatedAt.toISOString(),
      }))}
    />
  );
}
