export const CONTACT_STATUSES = ["Lead", "Customer", "Inactive"] as const;

export type ContactStatus = (typeof CONTACT_STATUSES)[number];

export type ContactActionState = {
  ok: boolean;
  message: string;
  errors?: Partial<Record<"name" | "email" | "phone" | "company" | "status", string>>;
};

export const initialContactActionState: ContactActionState = {
  ok: false,
  message: "",
};

export function isContactStatus(value: FormDataEntryValue | null): value is ContactStatus {
  return typeof value === "string" && CONTACT_STATUSES.includes(value as ContactStatus);
}
