export const DEAL_STAGES = ["Lead", "Contacted", "Proposal", "Won", "Lost"] as const;
export const OPEN_DEAL_STAGES = ["Lead", "Contacted", "Proposal"] as const;

export type DealStage = (typeof DEAL_STAGES)[number];
export type OpenDealStage = (typeof OPEN_DEAL_STAGES)[number];

export function isDealStage(value: unknown): value is DealStage {
  return typeof value === "string" && DEAL_STAGES.includes(value as DealStage);
}
