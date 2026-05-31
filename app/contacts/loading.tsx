export default function LoadingContacts() {
  return (
    <div className="min-h-screen bg-background">
      <div className="grid min-h-screen grid-cols-1 lg:grid-cols-[260px_1fr]">
        <div className="hidden border-r border-border bg-surface lg:block" />
        <main className="p-4 sm:p-6">
          <div className="mx-auto flex max-w-6xl flex-col gap-5">
            <div className="h-28 rounded-lg border border-border bg-surface" />
            <div className="rounded-lg border border-border bg-surface p-3">
              <div className="h-10 rounded bg-surface-muted" />
              <div className="mt-3 space-y-2">
                {Array.from({ length: 6 }).map((_, index) => (
                  <div key={index} className="h-14 rounded bg-surface-muted" />
                ))}
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
