import { createFileRoute } from "@tanstack/react-router";
import { Percent } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { ADMIN_NAV_GROUPS, ADMIN_USER } from "@/components/dashboard/admin-nav";
import { adminBeforeLoad } from "@/config/admin-routes";
import { useAdminCommissions } from "@/hooks/use-api";
import { GrabCard, GrabStatCard, GrabPriceTag } from "@/components/grab";

export const Route = createFileRoute("/internal/console-7f3a9b2c4e8d1a6f_/commissions")({
  head: () => ({ meta: [{ title: "Commissions — Console" }, { name: "robots", content: "noindex" }] }),
  beforeLoad: adminBeforeLoad,
  component: CommissionsPage,
});

function CommissionsPage() {
  const { data: rows, isLoading } = useAdminCommissions();
  const commissions = rows ?? [];
  const totalRevenue = commissions.reduce((s, r) => s + r.revenue, 0);
  const totalGMV = commissions.reduce((s, r) => s + r.gmv, 0);

  return (
    <DashboardShell title="Commissions" subtitle="Platform take from completed orders." role="Administrator" user={ADMIN_USER} groups={ADMIN_NAV_GROUPS}>
      <div className="grid gap-4 sm:grid-cols-4">
        <GrabStatCard code="REV" label="Platform revenue" tone="primary" icon={<Percent />}
          value={<><span className="grab-num">{totalRevenue.toLocaleString()}</span> <span className="text-sm font-mono text-text-muted">XAF</span></>} />
        <GrabStatCard code="GMV" label="Underlying GMV"
          value={<><span className="grab-num">{totalGMV.toLocaleString()}</span> <span className="text-sm font-mono text-text-muted">XAF</span></>} />
        <GrabStatCard code="RT" label="Take rate" value="5.0%" />
        <GrabStatCard code="MOS" label="Months shown" value={String(commissions.length)} />
      </div>

      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="CHART · COMMISSIONS" title="Monthly platform revenue" />
        </div>
        <div className="h-64 p-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={[...commissions].reverse()}>
              <XAxis dataKey="month" tick={{ fontSize: 10 }} />
              <YAxis tick={{ fontSize: 10 }} />
              <Tooltip contentStyle={{ background: "var(--color-card)", border: "1px solid var(--color-border)", borderRadius: 6, fontSize: 12 }} />
              <Bar dataKey="revenue" fill="var(--color-primary)" radius={[2, 2, 0, 0]} name="Commission" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GrabCard>

      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="TABLE · MONTHLY" title="Monthly breakdown" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-default bg-subtle">
                {["Month", "GMV", "Orders", "Rate", "Commission"].map((h) => (
                  <th key={h} className="px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-default">
              {isLoading && <tr><td colSpan={5} className="px-4 py-10 text-center text-text-muted">Loading…</td></tr>}
              {commissions.map((r) => (
                <tr key={r.month} className="hover:bg-subtle">
                  <td className="px-4 py-3 font-bold text-text-primary">{r.month}</td>
                  <td className="px-4 py-3"><GrabPriceTag amount={r.gmv} size="sm" /></td>
                  <td className="px-4 py-3 text-text-secondary">{r.orders}</td>
                  <td className="px-4 py-3 text-text-secondary">{r.rate}%</td>
                  <td className="px-4 py-3"><GrabPriceTag amount={r.revenue} size="sm" /></td>
                </tr>
              ))}
              {!isLoading && commissions.length === 0 && (
                <tr><td colSpan={5} className="px-4 py-10 text-center text-text-muted">No commission data yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </GrabCard>
    </DashboardShell>
  );
}
