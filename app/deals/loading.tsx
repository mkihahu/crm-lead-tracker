import { AppShell } from "@/components/app-shell";

export default function LoadingDeals() {
  return (
    <AppShell>
      <div className="mx-auto flex max-w-7xl flex-col gap-5">
        <div className="h-28 rounded-lg border border-border bg-surface" />
        <div className="grid gap-3 xl:grid-cols-5">
          {Array.from({ length: 5 }).map((_, index) => (
            <div
              key={index}
              className="h-96 rounded-lg border border-border bg-surface"
            />
          ))}
        </div>
      </div>
    </AppShell>
  );
}
