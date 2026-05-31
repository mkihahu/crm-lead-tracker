import { AppShell } from "@/components/app-shell";

export default function LoadingDashboard() {
  return (
    <AppShell>
      <div className="mx-auto flex max-w-7xl flex-col gap-5">
        <div className="h-40 rounded-lg border border-border bg-surface" />
        <div className="grid gap-5 xl:grid-cols-[1fr_1.35fr]">
          <div className="h-96 rounded-lg border border-border bg-surface" />
          <div className="h-96 rounded-lg border border-border bg-surface" />
        </div>
      </div>
    </AppShell>
  );
}
