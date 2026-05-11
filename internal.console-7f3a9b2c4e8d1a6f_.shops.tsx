import { createFileRoute, Link } from "@tanstack/react-router";
import { Search, Store } from "lucide-react";
import { useState } from "react";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { ADMIN_NAV_GROUPS, ADMIN_USER } from "@/components/dashboard/admin-nav";
import { adminBeforeLoad } from "@/config/admin-routes";
import { useAdminShops, useAdminStats } from "@/hooks/use-api";
import { GrabCard, GrabBadge, GrabStatCard, GrabButton } from "@/components/grab";

export const Route = createFileRoute("/internal/console-7f3a9b2c4e8d1a6f_/shops")({
  head: () => ({ meta: [{ title: "Shops — Console" }, { name: "robots", content: "noindex" }] }),
  beforeLoad: adminBeforeLoad,
  component: ShopsPage,
});

function ShopsPage() {
  const [q, setQ] = useState("");
  const { data: stats } = useAdminStats();
  const { data: shops, isLoading } = useAdminShops(q);

  return (
    <DashboardShell title="Shops" subtitle="All vendor shops on the platform." role="Administrator" user={ADMIN_USER} groups={ADMIN_NAV_GROUPS}>
      <div className="grid gap-4 sm:grid-cols-3">
        <GrabStatCard code="ACT" label="Active shops" value={String(stats?.active_shops ?? 0)} tone="primary" icon={<Store />} />
        <GrabStatCard code="KYC" label="Pending KYC" value={String(stats?.pending_kyc ?? 0)} tone={stats?.pending_kyc ? "warning" : "success"} />
        <GrabStatCard code="VND" label="Total vendors" value={String(stats?.total_vendors ?? 0)} />
      </div>

      <GrabCard>
        <div className="p-4">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search shop name or handle…"
              className="h-9 w-full rounded-md border border-default bg-surface pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted grab-focus" />
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-default bg-subtle">
                {["Shop", "Handle", "City", "Status", "Rating", ""].map((h) => (
                  <th key={h} className="px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-default">
              {isLoading && <tr><td colSpan={6} className="px-4 py-10 text-center text-text-muted">Loading…</td></tr>}
              {(shops ?? []).map((s) => (
                <tr key={s.id} className="hover:bg-subtle">
                  <td className="px-4 py-3 font-bold text-text-primary">{s.name}</td>
                  <td className="px-4 py-3 font-mono text-xs text-text-muted">@{s.handle}</td>
                  <td className="px-4 py-3 text-text-secondary">{s.city}</td>
                  <td className="px-4 py-3"><GrabBadge tone={s.status === "active" ? "success" : "warning"}>{s.status}</GrabBadge></td>
                  <td className="px-4 py-3 text-text-secondary">{s.rating} ★</td>
                  <td className="px-4 py-3 text-right">
                    <Link to="/shop/$shopId" params={{ shopId: s.handle }}>
                      <GrabButton size="sm" variant="ghost">View</GrabButton>
                    </Link>
                  </td>
                </tr>
              ))}
              {!isLoading && (shops ?? []).length === 0 && (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-text-muted">No shops found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </GrabCard>
    </DashboardShell>
  );
}
