import { PrismaClient } from "@prisma/client";
import { hashPassword } from "../lib/password";

const prisma = new PrismaClient();

const contacts = [
  {
    name: "Amara Okafor",
    email: "amara.okafor@northstar.co",
    phone: "+1 (415) 555-0184",
    company: "Northstar Analytics",
    status: "Customer",
  },
  {
    name: "Ethan Brooks",
    email: "ethan.brooks@meridianlabs.io",
    phone: "+1 (212) 555-0142",
    company: "Meridian Labs",
    status: "Lead",
  },
  {
    name: "Priya Shah",
    email: "priya.shah@atlasops.com",
    phone: "+1 (646) 555-0198",
    company: "Atlas Operations",
    status: "Customer",
  },
  {
    name: "Mateo Garcia",
    email: "mateo.garcia@fieldstonehq.com",
    phone: "+1 (305) 555-0127",
    company: "Fieldstone HQ",
    status: "Lead",
  },
  {
    name: "Sofia Bennett",
    email: "sofia.bennett@lumahealth.com",
    phone: "+1 (617) 555-0119",
    company: "Luma Health",
    status: "Inactive",
  },
  {
    name: "Noah Kim",
    email: "noah.kim@signalworks.dev",
    phone: "+1 (206) 555-0161",
    company: "Signal Works",
    status: "Customer",
  },
  {
    name: "Maya Thompson",
    email: "maya.thompson@harborandco.com",
    phone: "+1 (312) 555-0106",
    company: "Harbor & Co.",
    status: "Lead",
  },
  {
    name: "Julian Reed",
    email: "julian.reed@clearpath.energy",
    phone: "+1 (512) 555-0133",
    company: "Clearpath Energy",
    status: "Inactive",
  },
  {
    name: "Leila Hassan",
    email: "leila.hassan@terrabloom.com",
    phone: "+1 (718) 555-0175",
    company: "Terra Bloom",
    status: "Customer",
  },
  {
    name: "Owen Carter",
    email: "owen.carter@novafinance.com",
    phone: "+1 (303) 555-0189",
    company: "Nova Finance",
    status: "Lead",
  },
];

const deals = [
  {
    title: "Northstar analytics rollout",
    company: "Northstar Analytics",
    value: 42000,
    stage: "Won",
  },
  {
    title: "Meridian Labs pilot",
    company: "Meridian Labs",
    value: 18500,
    stage: "Lead",
  },
  {
    title: "Atlas operations expansion",
    company: "Atlas Operations",
    value: 61000,
    stage: "Proposal",
  },
  {
    title: "Fieldstone HQ implementation",
    company: "Fieldstone HQ",
    value: 27500,
    stage: "Contacted",
  },
  {
    title: "Luma Health renewal",
    company: "Luma Health",
    value: 15600,
    stage: "Lost",
  },
  {
    title: "Signal Works enterprise plan",
    company: "Signal Works",
    value: 73000,
    stage: "Proposal",
  },
  {
    title: "Harbor & Co. onboarding",
    company: "Harbor & Co.",
    value: 22400,
    stage: "Contacted",
  },
  {
    title: "Nova Finance audit workspace",
    company: "Nova Finance",
    value: 33800,
    stage: "Lead",
  },
];

async function main() {
  const demoPassword = hashPassword("admin123", "josmart-demo-admin-salt");

  await prisma.user.upsert({
    where: { username: "admin" },
    update: {
      passwordHash: demoPassword.hash,
      passwordSalt: demoPassword.salt,
    },
    create: {
      username: "admin",
      passwordHash: demoPassword.hash,
      passwordSalt: demoPassword.salt,
    },
  });

  for (const contact of contacts) {
    await prisma.contact.upsert({
      where: { email: contact.email },
      update: contact,
      create: contact,
    });
  }

  for (const deal of deals) {
    await prisma.deal.upsert({
      where: { title: deal.title },
      update: deal,
      create: deal,
    });
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
