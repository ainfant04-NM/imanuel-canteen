import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  ChevronRight,
  LogOut,
  ReceiptText,
  UtensilsCrossed,
  Wallet,
} from "lucide-react";
import { getSession } from "@/lib/auth";
import { getOrdersForUser } from "@/lib/data";
import { formatINR } from "@/lib/format";
import { logoutAction } from "@/app/actions/auth";
import { InstallPrompt } from "@/components/pwa/install-prompt";

export const metadata: Metadata = { title: "Profile" };
export const dynamic = "force-dynamic";

function initials(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

export default async function ProfilePage() {
  const session = await getSession();
  if (!session) redirect("/login?next=/profile");
  if (session.role === "ADMIN") redirect("/admin");

  const orders = await getOrdersForUser(Number(session.userId));
  const completed = orders.filter((order) => order.status === "PICKED_UP");
  const spent = completed.reduce((sum, order) => sum + order.total, 0);

  const counts = new Map<string, number>();
  for (const order of orders) {
    if (order.status === "CANCELLED") continue;
    for (const item of order.items) {
      counts.set(item.name, (counts.get(item.name) ?? 0) + item.qty);
    }
  }
  const favourite = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="px-5 pb-8 pt-6">
      <header>
        <p className="text-[12px] text-ink-soft">Imanuel Canteen</p>
        <h1 className="mt-1 font-display text-4xl font-bold tracking-tight">
          Your profile
        </h1>
      </header>

      <section className="rise-in mt-5 flex items-center gap-4 rounded-3xl bg-ink p-5 text-paper">
        <span className="grid size-16 shrink-0 place-items-center rounded-full bg-turmeric font-display text-xl font-bold text-ink">
          {initials(session.name) || "IC"}
        </span>
        <div className="min-w-0">
          <p className="truncate font-display text-2xl font-bold">
            {session.name}
          </p>
          <p className="text-sm text-paper/60">{session.rollNo}</p>
          <p className="mt-1 inline-flex rounded-full bg-paper/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-paper/70">
            Student
          </p>
        </div>
      </section>

      <section className="mt-4 grid grid-cols-3 gap-2.5 text-center">
        <Stat label="Orders" value={String(orders.length)} />
        <Stat label="Picked up" value={String(completed.length)} />
        <Stat
          label="Spent"
          value={formatINR(spent)}
          accent={spent > 0}
        />
      </section>

      {favourite ? (
        <p className="mt-3 rounded-2xl bg-white px-4 py-3 text-sm text-ink-soft ring-1 ring-ink/6">
          Your usual:{" "}
          <span className="font-semibold text-ink">{favourite[0]}</span> ·{" "}
          {favourite[1]} ordered
        </p>
      ) : null}

      <InstallPrompt />

      <section className="mt-5 overflow-hidden rounded-3xl bg-white ring-1 ring-ink/6">
        <Row
          href="/orders"
          icon={<ReceiptText className="size-4" aria-hidden />}
          label="Order history"
          hint={`${orders.length} total`}
        />
        <Row
          href="/menu"
          icon={<UtensilsCrossed className="size-4" aria-hidden />}
          label="Back to the menu"
          hint="Order something"
        />
      </section>

      <section className="mt-5 rounded-3xl border border-dashed border-ink/15 px-4 py-4 text-xs leading-relaxed text-ink-soft">
        <p className="inline-flex items-center gap-1.5 font-semibold text-ink">
          <Wallet className="size-3.5" aria-hidden />
          Pay at the counter
        </p>
        <p className="mt-1">
          Imanuel Canteen takes cash or UPI when you collect. No card details
          are stored in this app.
        </p>
      </section>

      <form action={logoutAction} className="mt-5">
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-tomato/25 bg-white px-5 py-3.5 text-sm font-semibold text-tomato-deep transition-colors hover:bg-tomato/5"
        >
          <LogOut className="size-4" aria-hidden />
          Sign out
        </button>
      </form>

      <p className="mt-6 text-center text-[11px] leading-relaxed text-ink-faint">
        Imanuel Canteen · Christ the King Engineering College
        <br />
        Pre-order demo · v1.0
      </p>
    </div>
  );
}

function Stat({
  label,
  value,
  accent = false,
}: {
  label: string;
  value: string;
  accent?: boolean;
}) {
  return (
    <div className="rounded-2xl bg-white px-2 py-3.5 ring-1 ring-ink/6">
      <p
        className={
          "truncate font-display text-lg font-bold tabular-nums " +
          (accent ? "text-leaf-deep" : "text-ink")
        }
        title={value}
      >
        {value}
      </p>
      <p className="mt-0.5 text-[11px] text-ink-faint">{label}</p>
    </div>
  );
}

function Row({
  href,
  icon,
  label,
  hint,
}: {
  href: string;
  icon: React.ReactNode;
  label: string;
  hint: string;
}) {
  return (
    <Link
      href={href}
      className="flex items-center gap-3 border-b border-ink/6 px-4 py-3.5 last:border-0 hover:bg-steel/50"
    >
      <span className="grid size-9 place-items-center rounded-full bg-steel text-ink-soft">
        {icon}
      </span>
      <span className="flex-1 text-sm font-medium">{label}</span>
      <span className="text-xs text-ink-faint">{hint}</span>
      <ChevronRight className="size-4 text-ink-faint" aria-hidden />
    </Link>
  );
}
