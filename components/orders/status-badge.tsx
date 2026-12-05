import { cn, STATUS_LABEL, type OrderStatusValue } from "@/lib/format";

const STYLES: Record<OrderStatusValue, string> = {
  PLACED: "bg-steel text-ink",
  PREPARING: "bg-turmeric text-ink",
  READY: "bg-leaf text-white",
  PICKED_UP: "bg-ink/6 text-ink-soft",
  CANCELLED: "bg-tomato/10 text-tomato-deep",
};

export function StatusBadge({ status }: { status: OrderStatusValue }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full px-2.5 py-1 text-[11px] font-semibold",
        STYLES[status],
      )}
    >
      {STATUS_LABEL[status]}
    </span>
  );
}
