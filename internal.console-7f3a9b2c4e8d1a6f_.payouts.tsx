import { createFileRoute } from "@tanstack/react-router";
import { Download } from "lucide-react";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { ADMIN_NAV_GROUPS, ADMIN_USER } from "@/components/dashboard/admin-nav";
import { adminBeforeLoad } from "@/config/admin-routes";
import { useAdminPayouts } from "@/hooks/use-api";
import { GrabCard, GrabBadge, GrabStatCard, GrabPriceTag, GrabButton } from "@/components/grab";
import { toast } from "sonner";

export const Route = createFileRoute("/internal/console-7f3a9b2c4e8d1a6f_/payouts")({
  head: () => ({ meta: [{ title: "Payouts — Console" }, { name: "robots", content: "noindex" }] }),
  beforeLoad: adminBeforeLoad,
  component: PayoutsPage,
});

function PayoutsPage() {
  const { data: page, isLoading } = useAdminPayouts();
  const payouts = page?.results ?? [];
  const totalPaid = payouts.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);
  const totalPending = payouts.filter((p) => p.status === "pending").reduce((s, p) => s + p.amount, 0);

  return (
    <DashboardShell title="Payouts" subtitle="All vendor payout records." role="Administrator" user={ADMIN_USER} groups={ADMIN_NAV_GROUPS}
      actions={<GrabButton variant="secondary" onClick={() => toast("Exporting…")}><Download /> Export CSV</GrabButton>}>
      <div className="grid gap-4 sm:grid-cols-3">
        <GrabStatCard code="TOT" label="Total payouts" value={String(payouts.length)} tone="primary" />
        <GrabStatCard code="PAI" label="Amount paid" value={<><span className="grab-num">{totalPaid.toLocaleString()}</span> <span className="text-sm font-mono text-text-muted">XAF</span></>} />
        <GrabStatCard code="PND" label="Pending" value={<><span className="grab-num">{totalPending.toLocaleString()}</span> <span className="text-sm font-mono text-text-muted">XAF</span></>} tone={totalPending > 0 ? "warning" : "success"} />
      </div>

      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="PAYOUTS · ALL" title="All payout records" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-default bg-subtle">
                {["Ref", "Recipient", "Amount", "Method", "Date", "Status"].map((h) => (
                  <th key={h} className="px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-default">
              {isLoading && <tr><td colSpan={6} className="px-4 py-10 text-center text-text-muted">Loading…</td></tr>}
              {payouts.map((p) => (
                <tr key={p.id} className="hover:bg-subtle">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-text-primary">{p.id}</td>
                  <td className="px-4 py-3 text-text-secondary">{p.recipient_name ?? p.recipient}</td>
                  <td className="px-4 py-3"><GrabPriceTag amount={p.amount} size="sm" /></td>
                  <td className="px-4 py-3 text-text-secondary">{p.method}</td>
                  <td className="px-4 py-3 font-mono text-xs text-text-muted">{p.payout_date?.slice(0, 10)}</td>
                  <td className="px-4 py-3"><GrabBadge tone={p.status === "paid" ? "success" : "warning"}>{p.status}</GrabBadge></td>
                </tr>
              ))}
              {!isLoading && payouts.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-text-muted">No payouts yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </GrabCard>
    </DashboardShell>
  );
}
