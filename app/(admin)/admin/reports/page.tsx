import type { Metadata } from "next";
import Link from "next/link";
import {
  BarChart3,
  CircleDollarSign,
  ReceiptText,
  TrendingUp,
  Trophy,
} from "lucide-react";
import { getReportData } from "@/lib/data";
import { cn, formatINR } from "@/lib/format";

export const metadata: Metadata = { title: "Reports" };
export const dynamic = "force-dynamic";

export default async function AdminReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const params = await searchParams;
  const days =
    params.days === "30" ? 30 : params.days === "90" ? 90 : 7;
  const report = await getReportData(days);
  const maxRevenue = Math.max(1, ...report.daily.map((day) => day.revenue));

  return (
    <div>
      <header className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="eyebrow">Business review</p>
          <h1 className="mt-1 font-display text-[34px] font-bold leading-none tracking-tight text-forest sm:text-4xl">
            Reports
          </h1>
          <p className="mt-2 text-sm text-muted">
            {report.orderCount} accepted orders ·{" "}
            {formatINR(report.revenue)} expected · avg{" "}
            {formatINR(report.averageOrder)}
          </p>
        </div>
        <div className="flex rounded-full border border-forest/10 bg-white p-1 shadow-soft">
          {[7, 30, 90].map((value) => (
            <Link
              key={value}
              href={`/admin/reports?days=${value}`}
              className={cn(
                "rounded-full px-3.5 py-1.5 text-[11px] font-semibold",
                report.days === value
                  ? "bg-forest text-white"
                  : "text-muted hover:text-forest",
              )}
            >
              {value} days
            </Link>
          ))}
        </div>
      </header>

      <section className="mt-5 grid grid-cols-2 gap-2.5 lg:grid-cols-4">
        <Stat
          icon={<ReceiptText className="size-4" aria-hidden />}
          label="Orders"
          value={String(report.orderCount)}
          hint="excluding rejected"
        />
        <Stat
          icon={<CircleDollarSign className="size-4" aria-hidden />}
          label="Revenue"
          value={formatINR(report.revenue)}
          hint="pay at pickup"
          accent
        />
        <Stat
          icon={<TrendingUp className="size-4" aria-hidden />}
          label="Average order"
          value={formatINR(report.averageOrder)}
          hint="per accepted ticket"
        />
        <Stat
          icon={<BarChart3 className="size-4" aria-hidden />}
          label="Completed"
          value={String(report.completedCount)}
          hint={`${report.rejectedCount} rejected / cancelled`}
        />
      </section>

      <div className="mt-4 grid gap-4 lg:grid-cols-[1.4fr_0.6fr]">
        <section className="rounded-[24px] border border-forest/8 bg-white p-4 shadow-soft">
          <div className="flex items-center justify-between">
            <div>
              <p className="eyebrow">Daily trend</p>
              <h2 className="mt-0.5 font-display text-lg font-bold text-forest">
                Revenue and orders
              </h2>
            </div>
            <span className="text-[10px] text-muted">last {report.days} days</span>
          </div>
          <div className="mt-4 flex h-40 items-end gap-1 overflow-hidden">
            {report.daily.map((day) => {
              const height = Math.max(
                4,
                Math.round((day.revenue / maxRevenue) * 100),
              );
              return (
                <div
                  key={day.key}
                  className="group relative flex flex-1 flex-col items-center justify-end gap-1"
                  title={`${day.label}: ${formatINR(day.revenue)} · ${day.orders} orders`}
                >
                  <span className="text-[8px] font-semibold tabular-nums text-muted opacity-0 transition-opacity group-hover:opacity-100">
                    {day.orders}
                  </span>
                  <span
                    className="w-full rounded-t-md bg-pine/80 transition-colors group-hover:bg-pine"
                    style={{ height: `${height}%` }}
                  />
                  <span className="text-[8px] text-muted">{day.label}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-[24px] border border-forest/8 bg-white p-4 shadow-soft">
          <div className="flex items-center gap-1.5">
            <Trophy className="size-4 text-amber" aria-hidden />
            <h2 className="font-display text-lg font-bold text-forest">
              Top dishes
            </h2>
          </div>
          {report.topDishes.length === 0 ? (
            <p className="mt-3 text-xs text-muted">No sales in this period.</p>
          ) : (
            <ul className="mt-3 space-y-2.5">
              {report.topDishes.map((dish, index) => (
                <li key={dish.name} className="flex items-center gap-2">
                  <span className="grid size-5 shrink-0 place-items-center rounded-full bg-mist text-[10px] font-bold text-forest">
                    {index + 1}
                  </span>
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-xs font-medium text-ink/80">
                      {dish.name}
                    </span>
                    <span className="block text-[10px] text-muted">
                      {dish.qty} sold
                    </span>
                  </span>
                  <span className="shrink-0 text-[11px] font-semibold tabular-nums text-forest">
                    {formatINR(dish.revenue)}
                  </span>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>

      <section className="mt-4 overflow-hidden rounded-[24px] border border-forest/8 bg-white shadow-soft">
        <div className="flex items-center justify-between border-b border-forest/8 px-4 py-3">
          <h2 className="font-display text-base font-bold text-forest">
            Day by day
          </h2>
          <span className="text-[10px] text-muted">accepted orders only</span>
        </div>
        <div className="max-h-80 overflow-y-auto">
          <table className="w-full text-left text-xs">
            <thead className="sticky top-0 bg-ivory text-[10px] uppercase tracking-wider text-muted">
              <tr>
                <th className="px-4 py-2 font-semibold">Day</th>
                <th className="px-4 py-2 text-right font-semibold">Orders</th>
                <th className="px-4 py-2 text-right font-semibold">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-forest/6">
              {[...report.daily].reverse().map((day) => (
                <tr key={day.key}>
                  <td className="px-4 py-2 text-ink/75">{day.label}</td>
                  <td className="px-4 py-2 text-right tabular-nums text-muted">
                    {day.orders}
                  </td>
                  <td className="px-4 py-2 text-right font-semibold tabular-nums text-forest">
                    {formatINR(day.revenue)}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}

function Stat({
  icon,
  label,
  value,
  hint,
  accent = false,
}: {
  icon: React.ReactNode;
  label: string;
  value: string;
  hint: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-2xl border border-forest/8 bg-white p-3.5 shadow-soft">
      <div className="flex items-center gap-1.5 text-[11px] font-medium text-muted">
        <span
          className={cn(
            "grid size-7 place-items-center rounded-full",
            accent ? "bg-pine/10 text-pine" : "bg-mist text-forest",
          )}
        >
          {icon}
        </span>
        {label}
      </div>
      <p className="mt-1.5 truncate font-display text-2xl font-bold tabular-nums text-forest">
        {value}
      </p>
      <p className="text-[11px] text-muted">{hint}</p>
    </div>
  );
}
