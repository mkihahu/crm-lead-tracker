import { prisma } from "@/lib/prisma";
import { ContactsWorkspace } from "@/components/contacts-workspace";

export const metadata = {
  title: "Contacts | Josmart CRM",
};

export const dynamic = "force-dynamic";

export default async function ContactsPage() {
  const [contacts, dealCount] = await Promise.all([
    prisma.contact.findMany({
      orderBy: [{ updatedAt: "desc" }, { name: "asc" }],
    }),
    prisma.deal.count(),
  ]);

  return (
    <ContactsWorkspace
      dealCount={dealCount}
      contacts={contacts.map((contact) => ({
        ...contact,
        createdAt: contact.createdAt.toISOString(),
        updatedAt: contact.updatedAt.toISOString(),
      }))}
    />
  );
}
