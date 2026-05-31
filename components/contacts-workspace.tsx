"use client";

import { useActionState, useEffect, useMemo, useState, useTransition } from "react";
import {
  type ContactActionState,
  type ContactStatus,
  CONTACT_STATUSES,
  initialContactActionState,
} from "@/lib/contacts";
import { createContact, deleteContact, updateContact } from "@/app/contacts/actions";
import { AppShell } from "@/components/app-shell";

export type ContactRow = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  company: string;
  status: string;
  createdAt: string;
  updatedAt: string;
};

type DrawerState =
  | { mode: "closed" }
  | { mode: "create" }
  | { mode: "edit"; contact: ContactRow };

const statusStyles: Record<ContactStatus, string> = {
  Lead: "border-amber-200 bg-amber-50 text-amber-800",
  Customer: "border-emerald-200 bg-emerald-50 text-emerald-800",
  Inactive: "border-zinc-200 bg-zinc-100 text-zinc-600",
};

export function ContactsWorkspace({
  contacts,
  dealCount,
}: {
  contacts: ContactRow[];
  dealCount: number;
}) {
  const [drawer, setDrawer] = useState<DrawerState>({ mode: "closed" });
  const [confirmingId, setConfirmingId] = useState<string | null>(null);
  const [isDeleting, startDeleteTransition] = useTransition();

  const totalCustomers = useMemo(
    () => contacts.filter((contact) => contact.status === "Customer").length,
    [contacts],
  );

  function handleDelete(contactId: string) {
    startDeleteTransition(() => {
      void deleteContact(contactId).then(() => setConfirmingId(null));
    });
  }

  return (
    <AppShell contactCount={contacts.length} dealCount={dealCount}>
          <div className="mx-auto flex max-w-6xl flex-col gap-5">
            <header className="rounded-lg border border-border bg-surface p-4 shadow-sm sm:p-5">
              <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
                <div>
                  <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                    Contacts
                  </p>
                  <h1 className="mt-2 text-2xl font-semibold tracking-tight">
                    Customer relationships
                  </h1>
                  <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
                    A clean source of truth for people, companies, and relationship
                    status.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setDrawer({ mode: "create" })}
                  className="inline-flex h-10 items-center justify-center rounded-md bg-brand px-4 text-sm font-medium text-brand-foreground shadow-sm transition hover:brightness-95"
                >
                  Add contact
                </button>
              </div>

              <div className="mt-5 grid gap-3 sm:grid-cols-3">
                <Metric label="Total contacts" value={contacts.length} />
                <Metric label="Customers" value={totalCustomers} />
                <Metric
                  label="Open leads"
                  value={contacts.filter((contact) => contact.status === "Lead").length}
                />
              </div>
            </header>

            <section className="overflow-hidden rounded-lg border border-border bg-surface shadow-sm">
              <div className="flex items-center justify-between border-b border-border px-4 py-3">
                <div>
                  <h2 className="text-sm font-semibold">Contact list</h2>
                  <p className="mt-1 text-xs text-muted">
                    Create, edit, and remove contacts from one workspace.
                  </p>
                </div>
              </div>

              {contacts.length === 0 ? (
                <div className="grid min-h-80 place-items-center px-6 py-12 text-center">
                  <div>
                    <p className="text-sm font-semibold">No contacts yet</p>
                    <p className="mt-2 max-w-sm text-sm leading-6 text-muted">
                      Add the first contact to start building the customer record.
                    </p>
                    <button
                      type="button"
                      onClick={() => setDrawer({ mode: "create" })}
                      className="mt-5 rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground shadow-sm transition hover:brightness-95"
                    >
                      Add contact
                    </button>
                  </div>
                </div>
              ) : (
                <div className="overflow-x-auto">
                  <table className="w-full min-w-[860px] border-collapse text-left text-sm">
                    <thead className="bg-surface-muted text-xs uppercase tracking-[0.12em] text-muted">
                      <tr>
                        <th className="px-4 py-3 font-medium">Name</th>
                        <th className="px-4 py-3 font-medium">Company</th>
                        <th className="px-4 py-3 font-medium">Status</th>
                        <th className="px-4 py-3 font-medium">Phone</th>
                        <th className="px-4 py-3 font-medium">Updated</th>
                        <th className="px-4 py-3 text-right font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {contacts.map((contact) => (
                        <tr
                          key={contact.id}
                          className="border-t border-border transition hover:bg-surface-muted/70"
                        >
                          <td className="px-4 py-3">
                            <div className="flex items-center gap-3">
                              <div className="grid size-9 shrink-0 place-items-center rounded-md bg-surface-muted text-xs font-semibold text-muted">
                                {initials(contact.name)}
                              </div>
                              <div className="min-w-0">
                                <p className="truncate font-medium">{contact.name}</p>
                                <p className="truncate text-xs text-muted">
                                  {contact.email}
                                </p>
                              </div>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-muted">{contact.company}</td>
                          <td className="px-4 py-3">
                            <StatusPill status={contact.status} />
                          </td>
                          <td className="px-4 py-3 text-muted">
                            {contact.phone || "Not set"}
                          </td>
                          <td className="px-4 py-3 text-muted">
                            {formatDate(contact.updatedAt)}
                          </td>
                          <td className="px-4 py-3">
                            {confirmingId === contact.id ? (
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setConfirmingId(null)}
                                  className="rounded-md border border-border px-3 py-1.5 text-xs font-medium transition hover:bg-surface-muted"
                                >
                                  Cancel
                                </button>
                                <button
                                  type="button"
                                  disabled={isDeleting}
                                  onClick={() => handleDelete(contact.id)}
                                  className="rounded-md bg-danger px-3 py-1.5 text-xs font-medium text-white transition hover:brightness-95 disabled:opacity-60"
                                >
                                  Delete
                                </button>
                              </div>
                            ) : (
                              <div className="flex justify-end gap-2">
                                <button
                                  type="button"
                                  onClick={() => setDrawer({ mode: "edit", contact })}
                                  className="rounded-md border border-border px-3 py-1.5 text-xs font-medium transition hover:bg-surface-muted"
                                >
                                  Edit
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setConfirmingId(contact.id)}
                                  className="rounded-md border border-border px-3 py-1.5 text-xs font-medium text-danger transition hover:bg-red-50"
                                >
                                  Delete
                                </button>
                              </div>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
            </section>
          </div>

      {drawer.mode !== "closed" ? (
        <ContactDrawer drawer={drawer} onClose={() => setDrawer({ mode: "closed" })} />
      ) : null}
    </AppShell>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-md border border-border bg-surface-muted px-3 py-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-xl font-semibold tracking-tight">{value}</p>
    </div>
  );
}

function ContactDrawer({
  drawer,
  onClose,
}: {
  drawer: Exclude<DrawerState, { mode: "closed" }>;
  onClose: () => void;
}) {
  const isCreate = drawer.mode === "create";
  const contact = drawer.mode === "edit" ? drawer.contact : null;
  const action = isCreate ? createContact : updateContact.bind(null, contact?.id ?? "");

  const [state, formAction, pending] = useActionState<ContactActionState, FormData>(
    action,
    initialContactActionState,
  );

  useEffect(() => {
    if (state.ok) {
      onClose();
    }
  }, [onClose, state.ok]);

  return (
    <div className="fixed inset-0 z-50 bg-black/20">
      <div className="absolute inset-y-0 right-0 flex w-full max-w-xl flex-col border-l border-border bg-surface shadow-2xl">
        <div className="flex items-start justify-between border-b border-border px-5 py-4">
          <div>
            <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
              {isCreate ? "New contact" : "Edit contact"}
            </p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight">
              {isCreate ? "Add a contact" : contact?.name}
            </h2>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="rounded-md border border-border px-3 py-1.5 text-sm font-medium transition hover:bg-surface-muted"
          >
            Close
          </button>
        </div>

        <form action={formAction} className="flex min-h-0 flex-1 flex-col">
          <div className="flex-1 space-y-4 overflow-y-auto px-5 py-5">
            <Field
              label="Name"
              name="name"
              defaultValue={contact?.name}
              error={state.errors?.name}
              required
            />
            <Field
              label="Email"
              name="email"
              type="email"
              defaultValue={contact?.email}
              error={state.errors?.email}
              required
            />
            <Field
              label="Phone"
              name="phone"
              type="tel"
              defaultValue={contact?.phone ?? ""}
              error={state.errors?.phone}
            />
            <Field
              label="Company"
              name="company"
              defaultValue={contact?.company}
              error={state.errors?.company}
              required
            />

            <label className="block">
              <span className="text-sm font-medium">Status</span>
              <select
                name="status"
                defaultValue={contact?.status ?? "Lead"}
                className="mt-2 h-10 w-full rounded-md border border-border bg-surface px-3 text-sm outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
              >
                {CONTACT_STATUSES.map((status) => (
                  <option key={status} value={status}>
                    {status}
                  </option>
                ))}
              </select>
              {state.errors?.status ? (
                <span className="mt-1 block text-xs text-danger">
                  {state.errors.status}
                </span>
              ) : null}
            </label>

            {state.message && !state.ok ? (
              <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-danger">
                {state.message}
              </p>
            ) : null}
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-border px-5 py-4">
            <button
              type="button"
              onClick={onClose}
              className="rounded-md border border-border px-4 py-2 text-sm font-medium transition hover:bg-surface-muted"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={pending}
              className="rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground shadow-sm transition hover:brightness-95 disabled:opacity-60"
            >
              {pending ? "Saving..." : isCreate ? "Create contact" : "Save changes"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function Field({
  label,
  name,
  defaultValue,
  error,
  type = "text",
  required = false,
}: {
  label: string;
  name: string;
  defaultValue?: string | null;
  error?: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <label className="block">
      <span className="text-sm font-medium">{label}</span>
      <input
        name={name}
        type={type}
        defaultValue={defaultValue ?? ""}
        required={required}
        className="mt-2 h-10 w-full rounded-md border border-border bg-surface px-3 text-sm outline-none transition placeholder:text-muted focus:border-brand focus:ring-2 focus:ring-brand/15"
      />
      {error ? <span className="mt-1 block text-xs text-danger">{error}</span> : null}
    </label>
  );
}

function StatusPill({ status }: { status: string }) {
  const safeStatus = CONTACT_STATUSES.includes(status as ContactStatus)
    ? (status as ContactStatus)
    : "Lead";

  return (
    <span
      className={`inline-flex rounded-full border px-2 py-1 text-xs font-medium ${statusStyles[safeStatus]}`}
    >
      {safeStatus}
    </span>
  );
}

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase())
    .join("");
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("en", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}
