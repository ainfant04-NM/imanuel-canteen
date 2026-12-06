import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import {
  BookOpenCheck,
  ChevronRight,
  LogOut,
  ReceiptText,
  ShieldCheck,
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
  const completed = orders.filter((order) => order.status === "COMPLETED");
  const spent = completed.reduce((sum, order) => sum + order.total, 0);

  const counts = new Map<string, number>();
  for (const order of orders) {
    if (order.status === "CANCELLED" || order.status === "REJECTED") continue;
    for (const item of order.items) {
      counts.set(item.name, (counts.get(item.name) ?? 0) + item.qty);
    }
  }
  const favourite = [...counts.entries()].sort((a, b) => b[1] - a[1])[0];

  return (
    <div className="px-4 pb-8 pt-4 sm:px-6 lg:px-8">
      <header>
        <p className="eyebrow">Imanuel Canteen</p>
        <h1 className="mt-1 font-display text-[34px] font-bold leading-none tracking-tight text-forest sm:text-4xl">
          Your profile
        </h1>
      </header>

      <section className="rise-in relative mt-5 flex items-center gap-4 overflow-hidden rounded-[28px] bg-forest p-5 text-white shadow-lift sm:p-6">
        <div
          aria-hidden
          className="pointer-events-none absolute -right-10 -top-16 size-44 rounded-full bg-pine/40 blur-2xl"
        />
        <span className="relative grid size-16 shrink-0 place-items-center rounded-full bg-amber font-display text-xl font-bold text-forest">
          {initials(session.name) || "IC"}
        </span>
        <div className="relative min-w-0">
          <p className="truncate font-display text-2xl font-bold">
            {session.name}
          </p>
          <p className="text-sm text-white/65">{session.rollNo}</p>
          <p className="mt-1 inline-flex rounded-full bg-white/10 px-2.5 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white/75">
            Student
          </p>
        </div>
      </section>

      <section className="mt-4 grid grid-cols-3 gap-2.5 text-center">
        <Stat label="Orders" value={String(orders.length)} />
        <Stat label="Completed" value={String(completed.length)} />
        <Stat label="Spent" value={formatINR(spent)} accent={spent > 0} />
      </section>

      {favourite ? (
        <p className="mt-3 rounded-2xl border border-forest/8 bg-white px-4 py-3 text-sm text-muted">
          Your usual:{" "}
          <span className="font-semibold text-forest">{favourite[0]}</span> ·{" "}
          {favourite[1]} ordered
        </p>
      ) : null}

      <InstallPrompt />

      <section className="mt-5 overflow-hidden rounded-[24px] border border-forest/8 bg-white shadow-soft">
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
        <Row
          href="/menu?available=1"
          icon={<BookOpenCheck className="size-4" aria-hidden />}
          label="Available right now"
          hint="Live stock"
        />
      </section>

      <section className="mt-5 rounded-[24px] border border-dashed border-forest/15 px-4 py-4 text-xs leading-relaxed text-muted">
        <p className="inline-flex items-center gap-1.5 font-semibold text-forest">
          <Wallet className="size-3.5" aria-hidden />
          Pay at the counter
        </p>
        <p className="mt-1">
          Imanuel Canteen takes cash or UPI when you collect. No card details
          are stored in this app.
        </p>
      </section>

      <section className="mt-5 flex items-start gap-3 rounded-[24px] bg-mist/60 px-4 py-4 text-xs leading-relaxed text-forest">
        <ShieldCheck className="mt-0.5 size-4 shrink-0" aria-hidden />
        <p>
          Your PIN is stored as a one-way hash. We never see it, and it is never
          sent to the canteen.
        </p>
      </section>

      <form action={logoutAction} className="mt-5">
        <button
          type="submit"
          className="flex w-full items-center justify-center gap-2 rounded-2xl border border-danger/25 bg-white px-5 py-3.5 text-sm font-semibold text-danger transition-colors hover:bg-danger/5"
        >
          <LogOut className="size-4" aria-hidden />
          Sign out
        </button>
      </form>

      <p className="mt-6 text-center text-[11px] leading-relaxed text-muted">
        Imanuel Canteen · Christ the King Engineering College
        <br />
        Pre-order platform · v1.1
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
    <div className="rounded-2xl border border-forest/8 bg-white px-2 py-3.5 shadow-soft">
      <p
        className={
          "truncate font-display text-lg font-bold tabular-nums " +
          (accent ? "text-pine" : "text-forest")
        }
        title={value}
      >
        {value}
      </p>
      <p className="mt-0.5 text-[11px] text-muted">{label}</p>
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
      className="flex items-center gap-3 border-b border-forest/6 px-4 py-3.5 last:border-0 hover:bg-ivory"
    >
      <span className="grid size-9 place-items-center rounded-full bg-mist text-forest">
        {icon}
      </span>
      <span className="flex-1 text-sm font-medium text-ink">{label}</span>
      <span className="text-xs text-muted">{hint}</span>
      <ChevronRight className="size-4 text-muted" aria-hidden />
    </Link>
  );
}
