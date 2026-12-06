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

export function greetingFor(date = new Date()): string {
  const hour = Number(
    new Intl.DateTimeFormat("en-IN", {
      hour: "numeric",
      hour12: false,
      timeZone: CAFE_TIME_ZONE,
    }).format(date),
  );
  if (hour < 12) return "Good morning";
  if (hour < 17) return "Good afternoon";
  return "Good evening";
}

export const ORDER_FLOW = [
  "PENDING",
  "ACCEPTED",
  "PREPARING",
  "READY",
  "COMPLETED",
] as const;

export type OrderStatus = import("./types").OrderStatus;
export type OrderStatusValue = OrderStatus;

export const STATUS_TONE: Record<
  OrderStatus,
  { chip: string; dot: string; label: string }
> = {
  PENDING: {
    chip: "bg-amber/20 text-[#7a5314]",
    dot: "bg-amber",
    label: "Pending",
  },
  ACCEPTED: {
    chip: "bg-mist text-forest",
    dot: "bg-pine",
    label: "Accepted",
  },
  PREPARING: {
    chip: "bg-amber/30 text-forest",
    dot: "bg-amber",
    label: "Preparing",
  },
  READY: {
    chip: "bg-pine text-white",
    dot: "bg-white",
    label: "Ready",
  },
  COMPLETED: {
    chip: "bg-forest/8 text-forest",
    dot: "bg-forest/50",
    label: "Completed",
  },
  REJECTED: {
    chip: "bg-danger/10 text-danger",
    dot: "bg-danger",
    label: "Rejected",
  },
  CANCELLED: {
    chip: "bg-ink/6 text-muted",
    dot: "bg-muted",
    label: "Cancelled",
  },
};

export const ACTIVE_STATUSES: OrderStatusValue[] = [
  "PENDING",
  "ACCEPTED",
  "PREPARING",
  "READY",
];

export const TERMINAL_STATUSES: OrderStatusValue[] = [
  "COMPLETED",
  "REJECTED",
  "CANCELLED",
];

export const STATUS_LABEL: Record<OrderStatusValue, string> = {
  PENDING: "Pending",
  ACCEPTED: "Accepted",
  PREPARING: "Preparing",
  READY: "Ready",
  COMPLETED: "Completed",
  REJECTED: "Rejected",
  CANCELLED: "Cancelled",
};

export function isActiveStatus(status: string): boolean {
  return ACTIVE_STATUSES.includes(status as OrderStatusValue);
}

export function isOrderStatus(value: unknown): value is OrderStatusValue {
  return (
    typeof value === "string" &&
    [
      "PENDING",
      "ACCEPTED",
      "PREPARING",
      "READY",
      "COMPLETED",
      "REJECTED",
      "CANCELLED",
    ].includes(value)
  );
}

export function cn(...values: Array<string | false | null | undefined>): string {
  return values.filter(Boolean).join(" ");
}
