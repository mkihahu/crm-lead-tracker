"use server";

import { revalidatePath } from "next/cache";
import { prisma } from "@/lib/prisma";
import {
  type ContactActionState,
  CONTACT_STATUSES,
  initialContactActionState,
  isContactStatus,
} from "@/lib/contacts";
import { requireSession } from "@/lib/session";

function readContactForm(formData: FormData) {
  return {
    name: String(formData.get("name") ?? "").trim(),
    email: String(formData.get("email") ?? "").trim().toLowerCase(),
    phone: String(formData.get("phone") ?? "").trim(),
    company: String(formData.get("company") ?? "").trim(),
    status: formData.get("status"),
  };
}

function validateContact(formData: FormData): ContactActionState & {
  values?: {
    name: string;
    email: string;
    phone: string | null;
    company: string;
    status: string;
  };
} {
  const values = readContactForm(formData);
  const errors: NonNullable<ContactActionState["errors"]> = {};

  if (!values.name) errors.name = "Name is required.";
  if (!values.email) {
    errors.email = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(values.email)) {
    errors.email = "Enter a valid email address.";
  }
  if (!values.company) errors.company = "Company is required.";
  if (!isContactStatus(values.status)) {
    errors.status = `Status must be ${CONTACT_STATUSES.join(", ")}.`;
  }

  if (Object.keys(errors).length > 0 || !isContactStatus(values.status)) {
    return {
      ok: false,
      message: "Please fix the highlighted fields.",
      errors,
    };
  }

  return {
    ...initialContactActionState,
    values: {
      name: values.name,
      email: values.email,
      phone: values.phone || null,
      company: values.company,
      status: values.status,
    },
  };
}

function uniqueEmailMessage(error: unknown): ContactActionState | null {
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "P2002"
  ) {
    return {
      ok: false,
      message: "That email is already attached to another contact.",
      errors: { email: "Use a unique email address." },
    };
  }

  return null;
}

export async function createContact(
  _previousState: ContactActionState,
  formData: FormData,
): Promise<ContactActionState> {
  await requireSession();
  const validated = validateContact(formData);

  if (!validated.values) {
    return validated;
  }

  try {
    await prisma.contact.create({ data: validated.values });
    revalidatePath("/contacts");
    return { ok: true, message: "Contact created." };
  } catch (error) {
    return uniqueEmailMessage(error) ?? {
      ok: false,
      message: "We could not create this contact. Please try again.",
    };
  }
}

export async function updateContact(
  id: string,
  _previousState: ContactActionState,
  formData: FormData,
): Promise<ContactActionState> {
  await requireSession();
  const validated = validateContact(formData);

  if (!validated.values) {
    return validated;
  }

  try {
    await prisma.contact.update({
      where: { id },
      data: validated.values,
    });
    revalidatePath("/contacts");
    return { ok: true, message: "Contact updated." };
  } catch (error) {
    return uniqueEmailMessage(error) ?? {
      ok: false,
      message: "We could not update this contact. Please try again.",
    };
  }
}

export async function deleteContact(id: string) {
  await requireSession();
  await prisma.contact.delete({ where: { id } });
  revalidatePath("/contacts");
}
