"use client";

import { useMemo, useState, useTransition } from "react";
import { updateDealStage } from "@/app/deals/actions";
import { AppShell } from "@/components/app-shell";
import {
  type DealStage,
  DEAL_STAGES,
  OPEN_DEAL_STAGES,
  isDealStage,
} from "@/lib/deals";

export type DealRow = {
  id: string;
  title: string;
  company: string;
  value: number;
  stage: string;
  createdAt: string;
  updatedAt: string;
};

const stageStyles: Record<DealStage, string> = {
  Lead: "border-amber-200 bg-amber-50 text-amber-800",
  Contacted: "border-sky-200 bg-sky-50 text-sky-800",
  Proposal: "border-violet-200 bg-violet-50 text-violet-800",
  Won: "border-emerald-200 bg-emerald-50 text-emerald-800",
  Lost: "border-zinc-200 bg-zinc-100 text-zinc-600",
};

const openStages = new Set<DealStage>(OPEN_DEAL_STAGES);

export function DealsWorkspace({
  deals,
  contactCount,
}: {
  deals: DealRow[];
  contactCount: number;
}) {
  const [items, setItems] = useState(deals);
  const [draggingId, setDraggingId] = useState<string | null>(null);
  const [overStage, setOverStage] = useState<DealStage | null>(null);
  const [isPending, startTransition] = useTransition();

  const pipelineValue = useMemo(
    () =>
      items
        .filter((deal) => isDealStage(deal.stage) && openStages.has(deal.stage))
        .reduce((total, deal) => total + deal.value, 0),
    [items],
  );

  const wonValue = useMemo(
    () =>
      items
        .filter((deal) => deal.stage === "Won")
        .reduce((total, deal) => total + deal.value, 0),
    [items],
  );

  function moveDeal(dealId: string, stage: DealStage) {
    const previousItems = items;
    const deal = previousItems.find((item) => item.id === dealId);

    if (!deal || deal.stage === stage) {
      setDraggingId(null);
      setOverStage(null);
      return;
    }

    setItems((currentItems) =>
      currentItems.map((item) => (item.id === dealId ? { ...item, stage } : item)),
    );
    setDraggingId(null);
    setOverStage(null);

    startTransition(() => {
      void updateDealStage(dealId, stage).catch(() => {
        setItems(previousItems);
      });
    });
  }

  return (
    <AppShell contactCount={contactCount} dealCount={items.length}>
      <div className="mx-auto flex max-w-7xl flex-col gap-5">
        <header className="rounded-lg border border-border bg-surface p-4 shadow-sm sm:p-5">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <p className="text-xs font-medium uppercase tracking-[0.14em] text-muted">
                Deals
              </p>
              <h1 className="mt-2 text-2xl font-semibold tracking-tight">
                Sales pipeline
              </h1>
              <p className="mt-2 max-w-2xl text-sm leading-6 text-muted">
                Move opportunities through each stage and keep value visible at a
                glance.
              </p>
            </div>
            <div className="rounded-md border border-border bg-surface-muted px-3 py-2 text-sm text-muted">
              {isPending ? "Saving changes..." : "Drag cards or use stage menus"}
            </div>
          </div>

          <div className="mt-5 grid gap-3 sm:grid-cols-3">
            <Metric label="Open pipeline" value={formatCurrency(pipelineValue)} />
            <Metric label="Won value" value={formatCurrency(wonValue)} />
            <Metric label="Total deals" value={String(items.length)} />
          </div>
        </header>

        <section className="pb-2">
          <div className="grid min-w-0 grid-cols-1 gap-3 md:grid-cols-2 xl:grid-cols-5">
            {DEAL_STAGES.map((stage) => {
              const stageDeals = items.filter((deal) => deal.stage === stage);
              const stageValue = stageDeals.reduce((total, deal) => total + deal.value, 0);
              const isOver = overStage === stage;

              return (
                <div
                  key={stage}
                  onDragOver={(event) => {
                    event.preventDefault();
                    setOverStage(stage);
                  }}
                  onDragLeave={() => setOverStage(null)}
                  onDrop={(event) => {
                    event.preventDefault();
                    const dealId = event.dataTransfer.getData("text/plain");
                    moveDeal(dealId, stage);
                  }}
                  className={`flex min-h-[24rem] min-w-0 flex-col rounded-lg border bg-surface transition xl:min-h-[560px] ${
                    isOver ? "border-brand shadow-sm" : "border-border"
                  }`}
                >
                  <div className="border-b border-border px-3 py-3">
                    <div className="flex items-center justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span
                            className={`inline-flex rounded-full border px-2 py-1 text-xs font-medium ${stageStyles[stage]}`}
                          >
                            {stage}
                          </span>
                          <span className="text-xs text-muted">{stageDeals.length}</span>
                        </div>
                        <p className="mt-2 text-xs text-muted">
                          {formatCurrency(stageValue)}
                        </p>
                      </div>
                    </div>
                  </div>

                  <div className="flex flex-1 flex-col gap-2 p-2">
                    {stageDeals.length === 0 ? (
                      <div className="grid min-h-32 place-items-center rounded-md border border-dashed border-border bg-surface-muted px-3 text-center text-xs leading-5 text-muted">
                        Drop a deal here
                      </div>
                    ) : (
                      stageDeals.map((deal) => (
                        <DealCard
                          key={deal.id}
                          deal={deal}
                          dragging={draggingId === deal.id}
                          onDragStart={() => setDraggingId(deal.id)}
                          onDragEnd={() => {
                            setDraggingId(null);
                            setOverStage(null);
                          }}
                          onMove={(nextStage) => moveDeal(deal.id, nextStage)}
                        />
                      ))
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </section>
      </div>
    </AppShell>
  );
}

function DealCard({
  deal,
  dragging,
  onDragStart,
  onDragEnd,
  onMove,
}: {
  deal: DealRow;
  dragging: boolean;
  onDragStart: () => void;
  onDragEnd: () => void;
  onMove: (stage: DealStage) => void;
}) {
  const safeStage = isDealStage(deal.stage) ? deal.stage : "Lead";

  return (
    <article
      draggable
      onDragStart={(event) => {
        event.dataTransfer.effectAllowed = "move";
        event.dataTransfer.setData("text/plain", deal.id);
        onDragStart();
      }}
      onDragEnd={onDragEnd}
      className={`rounded-md border border-border bg-surface p-3 shadow-sm transition hover:-translate-y-0.5 hover:shadow-md ${
        dragging ? "opacity-50" : ""
      }`}
    >
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h2 className="truncate text-sm font-semibold">{deal.title}</h2>
          <p className="mt-1 truncate text-xs text-muted">{deal.company}</p>
        </div>
        <span
          className={`shrink-0 rounded-full border px-2 py-1 text-[11px] font-medium ${stageStyles[safeStage]}`}
        >
          {safeStage}
        </span>
      </div>

      <div className="mt-4 flex items-center justify-between border-t border-border pt-3">
        <span className="text-xs text-muted">Deal value</span>
        <span className="font-mono text-sm font-semibold">
          {formatCurrency(deal.value)}
        </span>
      </div>

      <label className="mt-3 block">
        <span className="sr-only">Move deal stage</span>
        <select
          value={safeStage}
          onChange={(event) => onMove(event.target.value as DealStage)}
          className="h-9 w-full rounded-md border border-border bg-surface px-2 text-xs font-medium text-muted outline-none transition focus:border-brand focus:ring-2 focus:ring-brand/15"
        >
          {DEAL_STAGES.map((stage) => (
            <option key={stage} value={stage}>
              Move to {stage}
            </option>
          ))}
        </select>
      </label>
    </article>
  );
}

function Metric({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-border bg-surface-muted px-3 py-3">
      <p className="text-xs text-muted">{label}</p>
      <p className="mt-1 text-xl font-semibold tracking-tight">{value}</p>
    </div>
  );
}

function formatCurrency(value: number) {
  return new Intl.NumberFormat("en-US", {
    style: "currency",
    currency: "USD",
    maximumFractionDigits: 0,
  }).format(value);
}
