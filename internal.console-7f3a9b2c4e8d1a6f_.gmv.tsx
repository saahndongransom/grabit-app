import { createFileRoute } from "@tanstack/react-router";
import { Wallet } from "lucide-react";
import { Area, AreaChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { ADMIN_NAV_GROUPS, ADMIN_USER } from "@/components/dashboard/admin-nav";
import { adminBeforeLoad } from "@/config/admin-routes";
import { useAdminGMV, useAdminStats } from "@/hooks/use-api";
import { GrabCard, GrabStatCard, GrabPriceTag } from "@/components/grab";

export const Route = createFileRoute("/internal/console-7f3a9b2c4e8d1a6f_/gmv")({
  head: () => ({ meta: [{ title: "GMV & revenue — Console" }, { name: "robots", content: "noindex" }] }),
  beforeLoad: adminBeforeLoad,
  component: GmvPage,
});

function GmvPage() {
  const { data: gmv } = useAdminGMV();
  const { data: stats } = useAdminStats();
  const daily = gmv?.daily ?? [];
  const totalGMV = daily.reduce((s, d) => s + d.gmv, 0);
  const totalOrders = daily.reduce((s, d) => s + d.orders, 0);

  return (
    <DashboardShell
      title="GMV & revenue"
      subtitle="Gross merchandise value and platform take."
      role="Administrator"
      user={ADMIN_USER}
      groups={ADMIN_NAV_GROUPS}
    >
      <div className="grid gap-4 sm:grid-cols-4">
        <GrabStatCard code="GMV" label="GMV (30d)" tone="primary" icon={<Wallet />}
          value={<><span className="grab-num">{totalGMV.toLocaleString()}</span> <span className="text-sm font-mono text-text-muted">XAF</span></>} />
        <GrabStatCard code="ORD" label="Orders (30d)" value={String(totalOrders)} />
        <GrabStatCard code="TOT" label="All-time GMV"
          value={<><span className="grab-num">{(stats?.gmv_total ?? 0).toLocaleString()}</span> <span className="text-sm font-mono text-text-muted">XAF</span></>} />
        <GrabStatCard code="AVG" label="Avg order value"
          value={totalOrders > 0 ? `${Math.round(totalGMV / totalOrders).toLocaleString()} XAF` : "—"} />
      </div>

      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="CHART · GMV" title="Daily GMV — last 30 days" />
        </div>
        <div className="h-72 p-4">
          <ResponsiveContainer width="100%" height="100%">
            <AreaChart data={daily}>
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 6, fontSize: 12 }} />
              <Area type="monotone" dataKey="gmv" stroke="var(--color-primary)" fill="var(--color-primary)" fillOpacity={0.15} />
            </AreaChart>
          </ResponsiveContainer>
        </div>
      </GrabCard>

      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="VENDORS · TOP" title="Top vendors by revenue" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-default bg-subtle">
                <th className="px-5 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">#</th>
                <th className="px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Shop</th>
                <th className="px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Orders</th>
                <th className="px-5 py-2 text-right font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Revenue</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-default">
              {(gmv?.top_vendors ?? []).map((v, i) => (
                <tr key={v.shop__handle} className="hover:bg-subtle">
                  <td className="px-5 py-3 font-mono text-xs text-text-muted">#{i + 1}</td>
                  <td className="px-3 py-3 font-bold text-text-primary">{v.shop__name}</td>
                  <td className="px-3 py-3 text-text-secondary">{v.order_count}</td>
                  <td className="px-5 py-3 text-right"><GrabPriceTag amount={v.revenue} size="sm" /></td>
                </tr>
              ))}
              {(gmv?.top_vendors ?? []).length === 0 && (
                <tr><td colSpan={4} className="px-5 py-10 text-center text-text-muted">No data yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </GrabCard>
    </DashboardShell>
  );
}
