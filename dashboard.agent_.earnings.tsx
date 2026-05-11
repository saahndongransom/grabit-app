import { createFileRoute } from "@tanstack/react-router";
import { Wallet, Download } from "lucide-react";
import { Bar, BarChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { AGENT_NAV_GROUPS, AGENT_USER } from "@/components/dashboard/agent-nav";
import { useAgentStats, useAgentOrders } from "@/hooks/use-api";
import { GrabCard, GrabStatCard, GrabPriceTag, GrabBadge, GrabButton } from "@/components/grab";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/agent_/earnings")({
  head: () => ({ meta: [{ title: "Earnings — Agent — GrabIT" }] }),
  component: AgentEarningsPage,
});

function AgentEarningsPage() {
  const { data: stats } = useAgentStats();
  const { data: completedPage } = useAgentOrders("completed");
  const completed = completedPage?.results ?? [];

  // Build a 7-day earnings chart from completed orders
  const dayLabels = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  const earningsByDay = dayLabels.map((day, i) => ({
    day,
    amount: completed
      .filter((o) => new Date(o.placed_at).getDay() === (i + 1) % 7)
      .reduce((s, o) => s + o.total * 0.1, 0), // agent gets ~10% of order
  }));

  const total30d = completed
    .filter((o) => Date.now() - new Date(o.placed_at).getTime() < 30 * 86400_000)
    .reduce((s, o) => s + o.total * 0.1, 0);

  return (
    <DashboardShell
      title="Earnings"
      subtitle="Trips and payouts at a glance."
      role="Delivery agent"
      user={AGENT_USER}
      groups={AGENT_NAV_GROUPS}
      actions={
        <GrabButton variant="secondary" onClick={() => toast("Statement downloading…")}>
          <Download /> Statement (PDF)
        </GrabButton>
      }
    >
      <div className="grid gap-4 sm:grid-cols-4">
        <GrabStatCard
          code="TDY"
          label="Today"
          tone="primary"
          icon={<Wallet />}
          value={
            <>
              <span className="grab-num">{(stats?.today_deliveries ?? 0) * 1500}</span>{" "}
              <span className="text-sm font-mono text-text-muted">XAF</span>
            </>
          }
        />
        <GrabStatCard
          code="WK"
          label="This week"
          value={
            <>
              <span className="grab-num">{(stats?.week_earnings ?? 0).toLocaleString()}</span>{" "}
              <span className="text-sm font-mono text-text-muted">XAF</span>
            </>
          }
        />
        <GrabStatCard
          code="30D"
          label="Last 30 days"
          tone="success"
          value={
            <>
              <span className="grab-num">{Math.round(total30d).toLocaleString()}</span>{" "}
              <span className="text-sm font-mono text-text-muted">XAF</span>
            </>
          }
        />
        <GrabStatCard
          code="TRP"
          label="Completed trips"
          value={String(completed.length)}
        />
      </div>

      <GrabCard>
        <div className="flex items-center justify-between border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="CHART · WEEK" title="Earnings (7 days)" />
          <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">XAF</span>
        </div>
        <div className="h-72 p-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={earningsByDay}>
              <XAxis dataKey="day" stroke="var(--color-text-muted)" tickLine={false} axisLine={false} fontSize={11} />
              <YAxis stroke="var(--color-text-muted)" tickLine={false} axisLine={false} fontSize={11} />
              <Tooltip
                contentStyle={{
                  background: "var(--color-card)",
                  border: "1px solid var(--color-border)",
                  borderRadius: 6,
                  fontSize: 12,
                  color: "var(--color-text-primary)",
                }}
              />
              <Bar dataKey="amount" fill="var(--color-primary)" radius={[2, 2, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </GrabCard>

      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="HISTORY · COMPLETED" title="Completed deliveries" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-default bg-subtle">
                <th className="px-5 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Order</th>
                <th className="px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Date</th>
                <th className="px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Shop</th>
                <th className="px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">City</th>
                <th className="px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Earning</th>
                <th className="px-5 py-2 text-right font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-default">
              {completed.map((o) => (
                <tr key={o.order_id} className="hover:bg-subtle">
                  <td className="px-5 py-3 font-mono text-xs font-bold text-text-primary">{o.order_id}</td>
                  <td className="px-3 py-3 font-mono text-xs text-text-secondary">{o.placed_at.slice(0, 10)}</td>
                  <td className="px-3 py-3 text-text-secondary">{o.shop_name}</td>
                  <td className="px-3 py-3 text-text-secondary">{o.city}</td>
                  <td className="px-3 py-3"><GrabPriceTag amount={Math.round(o.total * 0.1)} size="sm" /></td>
                  <td className="px-5 py-3 text-right"><GrabBadge tone="success">Paid</GrabBadge></td>
                </tr>
              ))}
              {completed.length === 0 && (
                <tr><td colSpan={6} className="px-5 py-12 text-center text-text-muted">No completed deliveries yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </GrabCard>
    </DashboardShell>
  );
}
