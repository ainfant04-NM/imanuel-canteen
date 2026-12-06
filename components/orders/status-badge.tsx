import type { OrderStatus } from "@/lib/types";
import { cn, STATUS_LABEL, STATUS_TONE } from "@/lib/format";

export function StatusBadge({
  status,
  className,
}: {
  status: OrderStatus;
  className?: string;
}) {
  const tone = STATUS_TONE[status];
  return (
    <span
      className={cn(
        "pill",
        tone.chip,
        className,
      )}
    >
      <span className={cn("size-1.5 rounded-full", tone.dot)} aria-hidden />
      {STATUS_LABEL[status]}
    </span>
  );
}
