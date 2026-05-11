import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldAlert, Users, Store, Wallet, TrendingUp, Package, AlertTriangle, Activity } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DashboardShell, DashSectionHeader, DashAlert } from "@/components/dashboard/DashboardShell";
import { ADMIN_NAV_GROUPS, ADMIN_USER } from "@/components/dashboard/admin-nav";
import { adminBeforeLoad } from "@/config/admin-routes";
import { useAdminStats, useAdminGMV, useAdminVerificationQueue, useVerifyShop } from "@/hooks/use-api";
import { GrabCard, GrabStatCard, GrabBadge, GrabButton, GrabPriceTag } from "@/components/grab";

export const Route = createFileRoute("/internal/console-7f3a9b2c4e8d1a6f")({
  head: () => ({ meta: [{ title: "Admin console — GrabIT" }, { name: "robots", content: "noindex" }] }),
  beforeLoad: adminBeforeLoad,
  component: AdminConsolePage,
});

function AdminConsolePage() {
  const { data: stats } = useAdminStats();
  const { data: gmv } = useAdminGMV();
  const { data: verificationQueue } = useAdminVerificationQueue();
  const verifyMutation = useVerifyShop();

  const dailyData = gmv?.daily?.slice(-14) ?? [];
  const pendingVerification = verificationQueue ?? [];

  return (
    <DashboardShell
      title="Admin Console"
      subtitle="Platform overview — all systems."
      role="Administrator"
      user={ADMIN_USER}
      groups={ADMIN_NAV_GROUPS}
      alert={
        pendingVerification.length > 0 ? (
          <DashAlert
            tone="warning"
            title={`${pendingVerification.length} shop${pendingVerification.length > 1 ? "s" : ""} pending verification`}
            description="Review KYC documents and approve or reject."
            action={
              <Link to="/internal/console-7f3a9b2c4e8d1a6f_/verification">
                <GrabButton variant="secondary">Review queue</GrabButton>
              </Link>
            }
          />
        ) : undefined
      }
    >
      {/* KPI cluster */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <GrabStatCard code="USR" label="Total users" value={String(stats?.total_users ?? 0)} tone="primary" icon={<Users />} />
        <GrabStatCard code="SHP" label="Active shops" value={String(stats?.active_shops ?? 0)} icon={<Store />} />
        <GrabStatCard
          code="GMV"
          label="GMV (month)"
          icon={<Wallet />}
          value={
            <>
              <span className="grab-num">{(stats?.gmv_month ?? 0).toLocaleString()}</span>{" "}
              <span className="text-sm font-mono text-text-muted">XAF</span>
            </>
          }
        />
        <GrabStatCard code="DIS" label="Open disputes" value={String(stats?.open_disputes ?? 0)} icon={<ShieldAlert />} tone={stats?.open_disputes ? "warning" : "success"} />
      </div>

      <div className="grid gap-4 sm:grid-cols-4">
        <GrabStatCard code="VND" label="Vendors" value={String(stats?.total_vendors ?? 0)} />
        <GrabStatCard code="BUY" label="Buyers" value={String(stats?.total_buyers ?? 0)} />
        <GrabStatCard code="AGT" label="Agents" value={String(stats?.total_agents ?? 0)} />
        <GrabStatCard code="KYC" label="Pending KYC" value={String(stats?.pending_kyc ?? 0)} tone={stats?.pending_kyc ? "warning" : "success"} />
      </div>

      {/* GMV chart */}
      <GrabCard>
        <div className="flex items-center justify-between border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="CHART · GMV" title="Daily GMV — last 14 days" />
          <Link to="/internal/console-7f3a9b2c4e8d1a6f_/gmv" className="font-mono text-xs font-bold uppercase tracking-wider text-text-brand hover:underline">Full report →</Link>
        </div>
        <div className="h-64 p-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dailyData}>
              <XAxis dataKey="date" tick={{ fontSize: 10 }} tickFormatter={(v) => v.slice(5)} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 6, fontSize: 12 }} />
              <Bar dataKey="gmv" fill="var(--color-primary)" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GrabCard>

      {/* Top vendors */}
      {gmv?.top_vendors && gmv.top_vendors.length > 0 && (
        <GrabCard>
          <div className="flex items-center justify-between border-b border-default px-5 py-4">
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
                {gmv.top_vendors.slice(0, 8).map((v, i) => (
                  <tr key={v.shop__handle} className="hover:bg-subtle">
                    <td className="px-5 py-3 font-mono text-xs text-text-muted">#{i + 1}</td>
                    <td className="px-3 py-3 font-bold text-text-primary">{v.shop__name}</td>
                    <td className="px-3 py-3 text-text-secondary">{v.order_count}</td>
                    <td className="px-5 py-3 text-right"><GrabPriceTag amount={v.revenue} size="sm" /></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GrabCard>
      )}

      {/* Pending verification */}
      {pendingVerification.length > 0 && (
        <GrabCard>
          <div className="flex items-center justify-between border-b border-default px-5 py-4">
            <DashSectionHeader eyebrow="KYC · QUEUE" title="Pending verification" />
          </div>
          <div className="divide-y divide-default">
            {pendingVerification.map((item) => (
              <div key={item.shop_id} className="flex flex-wrap items-center gap-4 p-5">
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-text-primary">{item.shop_name}</p>
                  <p className="font-mono text-[10px] text-text-muted">@{item.shop_handle} · submitted {item.submitted_at.slice(0, 10)}</p>
                </div>
                <GrabBadge tone="warning">{item.documents.length} docs</GrabBadge>
                <div className="flex gap-2">
                  <GrabButton size="sm" onClick={() => verifyMutation.mutate({ shopId: item.shop_id, action: "approve" })}>Approve</GrabButton>
                  <GrabButton size="sm" variant="secondary" onClick={() => verifyMutation.mutate({ shopId: item.shop_id, action: "reject" })}>Reject</GrabButton>
                </div>
              </div>
            ))}
          </div>
        </GrabCard>
      )}
    </DashboardShell>
  );
}
