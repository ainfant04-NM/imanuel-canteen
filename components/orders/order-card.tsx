import Link from "next/link";
import { ChevronRight, Clock3 } from "lucide-react";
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
      className="group block rounded-[22px] border border-forest/8 bg-white p-4 shadow-[0_12px_30px_-26px_rgba(23,75,53,0.45)] transition-all hover:-translate-y-0.5 hover:border-pine/25 active:scale-[0.995]"
    >
      <div className="flex items-center justify-between gap-3">
        <span className="font-display text-lg font-bold text-forest">
          #{order.code}
        </span>
        <StatusBadge status={order.status} />
      </div>
      <p className="mt-1.5 flex items-center gap-1.5 text-[11px] font-medium text-muted">
        <Clock3 className="size-3.5" aria-hidden />
        Pickup {formatPickup(order.pickupAt).toLowerCase()}
      </p>
      <p className="mt-2 line-clamp-1 text-sm text-ink/75">{summary}</p>
      <div className="mt-3 flex items-center justify-between border-t border-dashed border-forest/10 pt-3">
        <span className="font-display text-base font-bold tabular-nums text-forest">
          {formatINR(order.total)}
        </span>
        <span className="inline-flex items-center gap-0.5 text-[11px] font-semibold text-pine">
          View order
          <ChevronRight className="size-3.5" aria-hidden />
        </span>
      </div>
    </Link>
  );
}
