import Link from "next/link";
import { ChevronRight } from "lucide-react";
import type { OrderView } from "@/lib/types";
import { formatINR, formatPickup } from "@/lib/format";
import { StatusBadge } from "@/components/orders/status-badge";

export function OrderCard({ order }: { order: OrderView }) {
  const summary = order.items
    .map((item) => `${item.qty}× ${item.name}`)
    .join(", ");

  return (
    <Link
      href={`/orders/${order.id}`}
      className="block rounded-3xl bg-white p-4 ring-1 ring-ink/6 transition-transform active:scale-[0.99]"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-display text-lg font-bold">#{order.code}</span>
        <StatusBadge status={order.status} />
      </div>
      <p className="mt-1 text-xs text-ink-faint">
        Pickup {formatPickup(order.pickupAt).toLowerCase()}
      </p>
      <p className="mt-2 line-clamp-1 text-sm text-ink-soft">{summary}</p>
      <div className="mt-3 flex items-center justify-between border-t border-dashed border-ink/10 pt-3">
        <span className="font-display text-base font-semibold tabular-nums">
          {formatINR(order.total)}
        </span>
        <span className="inline-flex items-center gap-0.5 text-xs font-medium text-ink-soft">
          View order
          <ChevronRight className="size-3.5" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
