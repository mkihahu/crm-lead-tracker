import { AppShell } from "@/components/app-shell";
import {
  type DealStage,
  DEAL_STAGES,
  OPEN_DEAL_STAGES,
  isDealStage,
} from "@/lib/deals";
import { prisma } from "@/lib/prisma";

export const metadata = {
  title: "Dashboard | Josmart CRM",
};

export const dynamic = "force-dynamic";

const openStages = new Set<DealStage>(OPEN_DEAL_STAGES);

export default async function DashboardPage() {
  const [contactCount, deals] = await Promise.all([
    prisma.contact.count(),
    prisma.deal.findMany({
      orderBy: [{ updatedAt: "desc" }, { title: "asc" }],
    }),
  ]);

  const stageGroups = DEAL_STAGES.map((stage) => {
    const stageDeals = deals.filter((deal) => deal.stage === stage);

    return {
      stage,
      count: stageDeals.length,
      value: stageDeals.reduce((total, deal) => total + deal.value, 0),
    };
  });

  const totalPipelineValue = deals
    .filter((deal) => isDealStage(deal.stage) && openStages.has(deal.stage))
    .reduce((total, deal) => total + deal.value, 0);

  const revenueByMonth = buildRevenueByMonth(
    deals
      .filter((deal) => deal.stage === "Won")
      .map((deal) => ({ value: deal.value, date: deal.updatedAt })),
  );

  return (
    <AppShell contactCount={contactCount} dealCount={deals.length}>
      <div className="mx-auto flex max-w-7xl flex-col gap-5">
        <header className="rounded-lg border border-border bg-surface p-4 shadow-sm sm:p-5">
          <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
            Dashboard
          </p>
          <div className="mt-2 flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
            <div>
              <h1 className="text-2xl font-semibold tracking-tight">
                Revenue overview
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
                A concise view of contacts, deal movement, open pipeline, and won
                revenue.
              </p>
            </div>
            <div className="rounded-md border border-border bg-surface-muted px-3 py-2 text-sm text-muted">
              Updated from live CRM data
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <Metric label="Total contacts" value={String(contactCount)} tone="blue" />
            <Metric label="Total deals" value={String(deals.length)} tone="brand" />
            <Metric
              label="Total pipeline value"
              value={formatCurrency(totalPipelineValue)}
              tone="amber"
            />
          </div>
        </header>

        <div className="grid gap-5 xl:grid-cols-[1fr_1.35fr]">
          <section className="rounded-lg border border-border bg-surface shadow-sm">
            <div className="border-b border-border px-4 py-3">
              <h2 className="text-sm font-semibold">Deals by stage</h2>
              <p className="mt-1 text-xs text-muted">
                Count and value distribution across the pipeline.
              </p>
            </div>
            <div className="space-y-3 p-4">
              {stageGroups.map((group) => (
                <StageRow key={group.stage} {...group} totalDeals={deals.length} />
              ))}
            </div>
          </section>

          <section className="rounded-lg border border-border bg-surface shadow-sm">
            <div className="flex items-center justify-between border-b border-border px-4 py-3">
              <div>
                <h2 className="text-sm font-semibold">Revenue by month</h2>
                <p className="mt-1 text-xs text-muted">
                  Won deal value over the last six months.
                </p>
              </div>
              <p className="font-mono text-sm font-semibold">
                {formatCurrency(
                  revenueByMonth.reduce((total, month) => total + month.value, 0),
                )}
              </p>
            </div>
            <RevenueChart months={revenueByMonth} />
          </section>
        </div>
      </div>
    </AppShell>
  );
}

const metricStyles = {
  brand:
    "border-brand/25 bg-[color-mix(in_srgb,var(--brand)_8%,var(--surface))] text-brand",
  blue:
    "border-accent-blue/25 bg-[color-mix(in_srgb,var(--accent-blue)_8%,var(--surface))] text-accent-blue",
  amber:
    "border-accent-amber/25 bg-[color-mix(in_srgb,var(--accent-amber)_9%,var(--surface))] text-accent-amber",
};

function Metric({
  label,
  value,
  tone,
}: {
  label: string;
  value: string;
  tone: keyof typeof metricStyles;
}) {
  return (
    <div className={`rounded-md border px-3 py-3 ${metricStyles[tone]}`}>
      <div className="flex items-center gap-2">
        <span className="size-2 rounded-full bg-current" />
        <p className="text-xs text-muted">{label}</p>
      </div>
      <p className="mt-2 text-xl font-semibold tracking-tight text-foreground">
        {value}
      </p>
    </div>
  );
}

function StageRow({
  stage,
  count,
  value,
  totalDeals,
}: {
  stage: DealStage;
  count: number;
  value: number;
  totalDeals: number;
}) {
  const width = totalDeals > 0 ? (count / totalDeals) * 100 : 0;

  return (
    <div className="rounded-md border border-border bg-surface-muted p-3">
      <div className="flex items-center justify-between gap-3">
        <div>
          <p className="text-sm font-medium">{stage}</p>
          <p className="mt-1 text-xs text-muted">
            {count} {count === 1 ? "deal" : "deals"}
          </p>
        </div>
        <p className="font-mono text-sm font-semibold">{formatCurrency(value)}</p>
      </div>
      <div className="mt-3 h-2 overflow-hidden rounded-full bg-surface">
        <div
          className="h-full rounded-full bg-brand"
          style={{ width: `${width}%` }}
        />
      </div>
    </div>
  );
}

function RevenueChart({
  months,
}: {
  months: Array<{ label: string; value: number }>;
}) {
  const maxValue = Math.max(...months.map((month) => month.value), 1);

  return (
    <div className="p-4">
      <div className="flex h-80 items-end gap-3 rounded-md border border-border bg-surface-muted p-4">
        {months.map((month) => {
          const height = Math.max((month.value / maxValue) * 100, month.value > 0 ? 8 : 2);

          return (
            <div key={month.label} className="flex min-w-0 flex-1 flex-col items-center gap-3">
              <div className="flex h-56 w-full items-end">
                <div
                  className="w-full rounded-t-md bg-brand transition"
                  style={{ height: `${height}%` }}
                  title={`${month.label}: ${formatCurrency(month.value)}`}
                />
              </div>
              <div className="w-full text-center">
                <p className="truncate text-xs font-medium">{month.label}</p>
                <p className="mt-1 truncate font-mono text-xs text-muted">
                  {formatCompactCurrency(month.value)}
                </p>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

function buildRevenueByMonth(deals: Array<{ value: number; date: Date }>) {
  const now = new Date();
  const months = Array.from({ length: 6 }, (_, index) => {
    const date = new Date(now.getFullYear(), now.getMonth() - (5 - index), 1);
    const key = monthKey(date);

    return {
      key,
      label: new Intl.DateTimeFormat("en-US", { month: "short" }).format(date),
      value: 0,
    };
  });

  for (const deal of deals) {
    const key = monthKey(deal.date);
    const month = months.find((item) => item.key === key);

    if (month) {
      month.value += deal.value;
    }
  }

  return months.map(({ label, value }) => ({ label, value }));
}

function monthKey(date: Date) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}

function formatCompactCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    notation: "compact",
    maximumFractionDigits: 1,
  }).format(value);
}
