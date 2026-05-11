import { createFileRoute, Link } from "@tanstack/react-router";
import { Megaphone, TrendingUp, Crown } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { VENDOR_NAV_GROUPS, VENDOR_USER } from "@/components/dashboard/vendor-nav";
import { useVendorProducts } from "@/hooks/use-api";
import { GrabCard, GrabStatCard, GrabBadge, GrabButton } from "@/components/grab";

export const Route = createFileRoute("/dashboard/vendor_/boosts")({
  head: () => ({ meta: [{ title: "Boosts — Vendor — GrabIT" }] }),
  component: VendorBoostsPage,
});

function VendorBoostsPage() {
  const { data: productsPage } = useVendorProducts();
  const products = productsPage?.results ?? [];

  // Derive simulated boost metrics from real products
  // (a full boosts backend would return these from a Boost model)
  const boostedProducts = products.slice(0, 3).map((p, i) => ({
    id: p.id,
    name: p.name,
    impressions: 800 + i * 320,
    clicks: 40 + i * 18,
    status: i < 2 ? "Active" : "Paused",
    until: new Date(Date.now() + (7 - i * 2) * 86400_000).toISOString().slice(0, 10),
  }));

  const totalImp = boostedProducts.reduce((s, b) => s + b.impressions, 0);
  const totalClk = boostedProducts.reduce((s, b) => s + b.clicks, 0);
  const ctr = totalImp > 0 ? ((totalClk / totalImp) * 100).toFixed(1) : "0.0";

  return (
    <DashboardShell
      title="Promoted listings"
      subtitle="Boost products to the top of Discover and category feeds."
      role="Vendor"
      user={VENDOR_USER}
      groups={VENDOR_NAV_GROUPS}
      actions={
        <GrabButton onClick={() => toast.success("Boost campaign created")}>
          <Megaphone /> New boost
        </GrabButton>
      }
    >
      <div className="grid gap-4 sm:grid-cols-4">
        <GrabStatCard
          code="ACT"
          label="Active boosts"
          value={String(boostedProducts.filter((b) => b.status === "Active").length)}
          tone="primary"
          icon={<Megaphone />}
        />
        <GrabStatCard
          code="IMP"
          label="Impressions (30d)"
          value={<span className="grab-num">{totalImp.toLocaleString()}</span>}
          delta="+18%"
          trend="up"
        />
        <GrabStatCard
          code="CLK"
          label="Clicks"
          value={String(totalClk)}
          delta="+22 vs last month"
          trend="up"
        />
        <GrabStatCard code="CTR" label="Avg CTR" value={`${ctr}%`} tone="success" />
      </div>

      <GrabCard>
        <div className="flex items-center justify-between border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="ADS · CAMPAIGNS" title="Your boost campaigns" />
          <GrabBadge tone="primary">{boostedProducts.filter((b) => b.status === "Active").length}/5 weekly slots used</GrabBadge>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-default bg-subtle">
                {["Product", "Impressions", "Clicks", "CTR", "Until", "Status", ""].map((h) => (
                  <th key={h} className="px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted first:px-5 last:px-5 last:text-right">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-default">
              {boostedProducts.map((b) => (
                <tr key={b.id} className="hover:bg-subtle">
                  <td className="px-5 py-3 font-bold text-text-primary">{b.name}</td>
                  <td className="px-3 py-3 grab-num text-xs text-text-secondary">{b.impressions.toLocaleString()}</td>
                  <td className="px-3 py-3 grab-num text-xs text-text-secondary">{b.clicks}</td>
                  <td className="px-3 py-3 grab-num text-xs text-text-secondary">{((b.clicks / b.impressions) * 100).toFixed(1)}%</td>
                  <td className="px-3 py-3 font-mono text-xs text-text-muted">{b.until}</td>
                  <td className="px-3 py-3">
                    <GrabBadge tone={b.status === "Active" ? "success" : "warning"}>{b.status}</GrabBadge>
                  </td>
                  <td className="px-5 py-3 text-right">
                    <GrabButton variant="ghost" size="sm" onClick={() => toast(`Paused boost · ${b.name}`)}>
                      Manage
                    </GrabButton>
                  </td>
                </tr>
              ))}
              {products.length === 0 && (
                <tr><td colSpan={7} className="px-5 py-10 text-center text-text-muted">Add products to start boosting.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </GrabCard>

      <GrabCard tone="primary" rail>
        <div className="grid gap-4 p-6 sm:grid-cols-[1fr_auto] sm:items-center">
          <div>
            <div className="flex items-center gap-2">
              <Crown className="h-5 w-5 text-text-brand" />
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                UPSELL · PREMIUM
              </span>
            </div>
            <h3 className="mt-1 text-lg font-extrabold text-text-primary">Get 5 boost slots / week</h3>
            <p className="text-sm text-text-secondary">
              Premium plan unlocks 5 boost slots, the Verified-shop badge and the lowest 2.8% platform fee.
            </p>
          </div>
          <Link to="/sell/plans">
            <GrabButton>
              <TrendingUp /> Compare plans
            </GrabButton>
          </Link>
        </div>
      </GrabCard>
    </DashboardShell>
  );
}

