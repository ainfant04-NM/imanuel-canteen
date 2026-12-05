// The canteen runs on IST; render times the same on server and device.
export const CAFE_TIME_ZONE = "Asia/Kolkata";

export function formatINR(paise: number): string {
  const rupees = paise / 100;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    minimumFractionDigits: Number.isInteger(rupees) ? 0 : 2,
    maximumFractionDigits: 2,
  }).format(rupees);
}

export function formatTime(date: Date | string): string {
  return new Intl.DateTimeFormat("en-IN", {
    hour: "numeric",
    minute: "2-digit",
    hour12: true,
    timeZone: CAFE_TIME_ZONE,
  }).format(new Date(date));
}

export function formatDay(date: Date | string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: CAFE_TIME_ZONE,
  }).format(new Date(date));
}

function dayKey(date: Date): string {
  return new Intl.DateTimeFormat("en-CA", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    timeZone: CAFE_TIME_ZONE,
  }).format(date);
}

export function formatPickup(date: Date | string): string {
  const value = new Date(date);
  const now = new Date();
  const tomorrow = new Date(now.getTime() + 24 * 60 * 60 * 1000);

  if (dayKey(value) === dayKey(now)) return `Today, ${formatTime(value)}`;
  if (dayKey(value) === dayKey(tomorrow)) {
    return `Tomorrow, ${formatTime(value)}`;
  }
  return `${formatDay(value)}, ${formatTime(value)}`;
}

export function relativeMinutes(date: Date | string): number {
  return Math.max(0, Math.floor((Date.now() - new Date(date).getTime()) / 60000));
}

export const ORDER_FLOW = ["PLACED", "PREPARING", "READY", "PICKED_UP"] as const;

export type OrderStatusValue =
  | "PLACED"
  | "PREPARING"
  | "READY"
  | "PICKED_UP"
  | "CANCELLED";

export const STATUS_LABEL: Record<OrderStatusValue, string> = {
  PLACED: "Placed",
  PREPARING: "Preparing",
  READY: "Ready",
  PICKED_UP: "Picked up",
  CANCELLED: "Cancelled",
};

export function nextStatus(status: OrderStatusValue): OrderStatusValue | null {
  const index = ORDER_FLOW.indexOf(status as (typeof ORDER_FLOW)[number]);
  if (index === -1 || index === ORDER_FLOW.length - 1) return null;
  return ORDER_FLOW[index + 1];
}

export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}
