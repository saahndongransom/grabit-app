import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  Wallet,
  Plus,
  AlertTriangle,
  Star,
  TrendingUp,
  ArrowDownToLine,
  Package,
  Users,
  Eye,
  RefreshCw,
} from "lucide-react";
import {
  Area,
  AreaChart,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  DashboardShell,
  DashSectionHeader,
  DashAlert,
} from "@/components/dashboard/DashboardShell";
import { VENDOR_NAV_GROUPS, VENDOR_USER } from "@/components/dashboard/vendor-nav";
import { useOrders, usePayouts, useVendorProducts, useMyShop } from "@/hooks/use-api";
import {
  GrabStatCard,
  GrabStatusPill,
  GrabButton,
  GrabBadge,
  GrabCard,
  GrabPriceTag,
} from "@/components/grab";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/vendor")({
  head: () => ({ meta: [{ title: "Vendor dashboard — GrabIT" }] }),
  component: VendorDashboard,
});

const VISIT_TABS = ["Daily", "Weekly", "Monthly"] as const;
// Static sparkline fallback — will be replaced when analytics endpoint is added
const VISIT_DATA = {
  Daily: Array.from({ length: 14 }, (_, i) => ({ label: `D-${14 - i}`, value: 40 + Math.round(Math.random() * 60) })),
  Weekly: Array.from({ length: 8 }, (_, i) => ({ label: `W${i + 1}`, value: 200 + i * 40 })),
  Monthly: Array.from({ length: 6 }, (_, i) => ({ label: `M${i + 1}`, value: 800 + i * 150 })),
};

const PIE_COLORS = ["var(--color-primary)", "var(--color-info)"];

function MiniPie({ segments }: { segments: { name: string; value: number }[] }) {
  const total = segments.reduce((s, x) => s + x.value, 0);
  let offset = 0;
  const size = 80;
  const r = 28;
  const cx = size / 2;
  const cy = size / 2;

  const arcs = segments.map((seg, i) => {
    const pct = seg.value / total;
    const startAngle = offset * 2 * Math.PI - Math.PI / 2;
    offset += pct;
    const endAngle = offset * 2 * Math.PI - Math.PI / 2;
    const x1 = cx + r * Math.cos(startAngle);
    const y1 = cy + r * Math.sin(startAngle);
    const x2 = cx + r * Math.cos(endAngle);
    const y2 = cy + r * Math.sin(endAngle);
    const large = pct > 0.5 ? 1 : 0;
    return {
      d: `M ${cx} ${cy} L ${x1} ${y1} A ${r} ${r} 0 ${large} 1 ${x2} ${y2} Z`,
      color: PIE_COLORS[i],
    };
  });

  return (
    <svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
      {arcs.map((a, i) => (
        <path key={i} d={a.d} fill={a.color} opacity={0.9} />
      ))}
    </svg>
  );
}

function VendorDashboard() {
  const [visitTab, setVisitTab] = useState<(typeof VISIT_TABS)[number]>("Daily");
  const { data: shop } = useMyShop();
  const { data: ordersPage } = useOrders();
  const { data: payoutsPage } = usePayouts();
  const { data: productsPage } = useVendorProducts();

  const orders = ordersPage?.results ?? [];
  const payouts = payoutsPage?.results ?? [];
  const products = productsPage?.results ?? [];

  const revenue30d = orders
    .filter((o) => {
      const d = new Date(o.placed_at);
      return Date.now() - d.getTime() < 30 * 86400_000 && o.status === "completed";
    })
    .reduce((s, o) => s + o.total, 0);

  const inEscrow = orders
    .filter((o) => ["paid_escrow", "preparing", "in_transit"].includes(o.status))
    .reduce((s, o) => s + o.total, 0);

  const pendingOrders = orders.filter((o) =>
    ["pending", "paid_escrow"].includes(o.status)
  );
  const lowStock = products.filter((p) => p.stock_qty !== undefined && p.stock_qty <= 5);

  const salesTrend = orders
    .filter((o) => o.status === "completed")
    .slice(-12)
    .map((o, i) => ({ label: `#${i + 1}`, sales: o.total }));

  const followerTrend = Array.from({ length: 8 }, (_, i) => ({
    followers: (shop?.followers_count ?? 0) - (7 - i) * 50,
  }));

  const actions = (
    <>
      <GrabButton variant="secondary">
        <ArrowDownToLine /> Export
      </GrabButton>
      <Link to="/sell">
        <GrabButton>
          <Plus /> Add product
        </GrabButton>
      </Link>
    </>
  );

  return (
    <DashboardShell
      title={shop?.name ?? "My Shop"}
      subtitle={shop ? `${shop.city} · ${shop.category}` : "Loading…"}
      role="Vendor"
      user={VENDOR_USER}
      groups={VENDOR_NAV_GROUPS}
      actions={actions}
      alert={
        lowStock.length > 0 ? (
          <DashAlert
            tone="warning"
            title={`${lowStock.length} product${lowStock.length > 1 ? "s are" : " is"} running low on stock`}
            description={`Top item: ${lowStock[0]?.name} (${lowStock[0]?.stock_qty} left).`}
            action={
              <Link to="/dashboard/vendor/products">
                <GrabButton variant="secondary">Review stock</GrabButton>
              </Link>
            }
          />
        ) : undefined
      }
    >
      {/* KPI cluster */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <GrabStatCard
          code="REV"
          label="Sales (30d)"
          tone="primary"
          icon={<Wallet />}
          value={
            <>
              <span className="grab-num">{revenue30d.toLocaleString()}</span>{" "}
              <span className="text-sm font-mono text-text-muted">XAF</span>
            </>
          }
          spark={salesTrend.map((s) => s.sales)}
        />
        <GrabStatCard
          code="ORD"
          label="Orders"
          value={String(orders.length)}
          icon={<Package />}
        />
        <GrabStatCard
          code="ESC"
          label="In escrow"
          icon={<ShieldCheck />}
          value={
            <>
              <span className="grab-num">{inEscrow.toLocaleString()}</span>{" "}
              <span className="text-sm font-mono text-text-muted">XAF</span>
            </>
          }
        />
        <GrabStatCard
          code="CVR"
          label="Rating"
          value={shop?.rating ? `${shop.rating}★` : "—"}
          icon={<Star />}
        />
      </div>

      {/* Audience KPIs */}
      <div className="grid gap-4 sm:grid-cols-3">
        <GrabStatCard
          code="FOL"
          label="Followers"
          icon={<Users />}
          value={<span className="grab-num">{(shop?.followers_count ?? 0).toLocaleString()}</span>}
          spark={followerTrend.map((f) => f.followers)}
        />
        <GrabStatCard
          code="PRD"
          label="Products listed"
          value={String(products.length)}
          icon={<Package />}
        />
        <GrabStatCard
          code="PAY"
          label="Payouts"
          value={String(payouts.length)}
          icon={<ArrowDownToLine />}
        />
      </div>

      {/* Sales chart */}
      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="ANALYTICS · SALES" title="Revenue trend" />
        </div>
        <div className="h-56 p-5">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={salesTrend}>
              <XAxis dataKey="label" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Area type="monotone" dataKey="sales" stroke="var(--color-primary)" fill="var(--color-primary)" fillOpacity={0.15} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </GrabCard>

      {/* Shop visits chart */}
      <GrabCard>
        <div className="flex items-center justify-between border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="ANALYTICS · TRAFFIC" title="Shop visits" />
          <div className="flex gap-1">
            {VISIT_TABS.map((t) => (
              <button
                key={t}
                onClick={() => setVisitTab(t)}
                className={`rounded-sm px-2 py-1 font-mono text-[10px] font-bold uppercase tracking-wider transition-colors ${
                  visitTab === t
                    ? "bg-primary text-primary-foreground"
                    : "text-text-muted hover:text-text-primary"
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>
        <div className="h-48 p-5">
          <ResponsiveContainer width="100%" height="100%">
            <LineChart data={VISIT_DATA[visitTab]}>
              <XAxis dataKey="label" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip />
              <Line type="monotone" dataKey="value" stroke="var(--color-primary)" dot={false} strokeWidth={2} />
            </LineChart>
          </ResponsiveContainer>
        </div>
      </GrabCard>

      {/* Pending orders */}
      {pendingOrders.length > 0 && (
        <GrabCard>
          <div className="flex items-center justify-between border-b border-default px-5 py-4">
            <DashSectionHeader eyebrow="ORDERS · PENDING" title="Needs action" />
            <Link to="/dashboard/vendor/orders" className="font-mono text-xs font-bold uppercase tracking-wider text-text-brand hover:underline">
              All orders →
            </Link>
          </div>
          <div className="divide-y divide-default">
            {pendingOrders.slice(0, 5).map((o) => (
              <div key={o.order_id} className="flex items-center justify-between px-5 py-3 hover:bg-subtle">
                <div>
                  <p className="text-sm font-bold text-text-primary">{o.order_id}</p>
                  <p className="font-mono text-[10px] text-text-muted">{o.placed_at.slice(0, 10)}</p>
                </div>
                <GrabPriceTag amount={o.total} size="sm" />
              </div>
            ))}
          </div>
        </GrabCard>
      )}
    </DashboardShell>
  );
}
