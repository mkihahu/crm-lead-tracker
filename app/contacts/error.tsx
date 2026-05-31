"use client";

export default function ContactsError({
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  return (
    <main className="grid min-h-screen place-items-center bg-background px-6">
      <div className="w-full max-w-md rounded-lg border border-border bg-surface p-6 shadow-sm">
        <p className="text-sm font-medium text-danger">Contacts unavailable</p>
        <h1 className="mt-2 text-2xl font-semibold tracking-tight">
          The contacts workspace could not load.
        </h1>
        <p className="mt-3 text-sm leading-6 text-muted">
          Check the local database setup, then try loading the page again.
        </p>
        <button
          type="button"
          onClick={reset}
          className="mt-5 rounded-md bg-brand px-4 py-2 text-sm font-medium text-brand-foreground shadow-sm transition hover:brightness-95"
        >
          Try again
        </button>
      </div>
    </main>
  );
}
