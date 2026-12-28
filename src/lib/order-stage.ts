/** The stages an order passes through, in order. Same list as the SAS3 office uses. */
const STAGES: Record<string, string> = {
  purchased: "Purchased",
  transport_to_yard: "On the way to our yard",
  at_yard: "At our yard",
  inspection: "Inspection",
  awaiting_booking: "Waiting for a ship",
  booked: "Ship booked",
  on_vessel: "On the ship",
  arrived_to_country: "Arrived in country",
  delivered_to_location: "At the delivery place",
  delivered: "Delivered",
};

const PAUSED: Record<string, string> = {
  on_hold: "On hold",
  blocked: "Blocked",
  refund: "Refund",
};

const KEYS = Object.keys(STAGES);
export const STAGE_TOTAL = KEYS.length;

export type OrderStage = {
  label: string;
  /** 1 to STAGE_TOTAL, or null when the order is paused or the stage is not known. */
  step: number | null;
  tone: "go" | "wait" | "stop" | "plain";
};

export function orderStage(status: string | null | undefined): OrderStage {
  const key = (status ?? "").trim().toLowerCase();
  if (PAUSED[key]) return { label: PAUSED[key], step: null, tone: "stop" };
  const index = KEYS.indexOf(key);
  if (index < 0) return { label: status?.trim() || "Purchased", step: null, tone: "plain" };
  return { label: STAGES[key], step: index + 1, tone: key === "delivered" ? "go" : "wait" };
}
