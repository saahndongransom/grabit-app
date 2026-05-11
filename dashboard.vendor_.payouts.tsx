import { createFileRoute } from "@tanstack/react-router";
import { Wallet, Download, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { VENDOR_NAV_GROUPS, VENDOR_USER } from "@/components/dashboard/vendor-nav";
import { usePayouts } from "@/hooks/use-api";
import { GrabCard, GrabStatCard, GrabPriceTag, GrabBadge, GrabButton } from "@/components/grab";

export const Route = createFileRoute("/dashboard/vendor_/payouts")({
  head: () => ({ meta: [{ title: "Payouts — Vendor — GrabIT" }] }),
  component: VendorPayoutsPage,
});

function VendorPayoutsPage() {
  const { data, isLoading } = usePayouts();
  const payouts = data?.results ?? [];
  const totalPaid = payouts.filter((p) => p.status === "paid").reduce((s, p) => s + p.amount, 0);

  return (
    <DashboardShell
      title="Payouts"
      subtitle="Track when your money lands in your mobile money wallet or bank."
      role="Vendor"
      user={VENDOR_USER}
      groups={VENDOR_NAV_GROUPS}
      actions={
        <>
          <GrabButton variant="secondary"><Download /> Statement (PDF)</GrabButton>
          <GrabButton onClick={() => toast.success("Payout request sent — funds in 24h")}><Wallet /> Request payout</GrabButton>
        </>
      }
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <GrabStatCard code="OUT" label="Paid (all time)" value={<><span className="grab-num">{totalPaid.toLocaleString()}</span>{" "}<span className="text-sm font-mono text-text-muted">XAF</span></>} tone="success" />
        <GrabStatCard code="CNT" label="Total payouts" value={String(payouts.length)} />
        <GrabStatCard code="FEE" label="Platform fee" value="3.5%" tone="neutral" delta="per transaction" trend="flat" />
      </div>

      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="PAYOUTS · HISTORY" title="Payout history" />
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center p-16 gap-2 text-text-muted"><Loader2 className="h-5 w-5 animate-spin" /> Loading…</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-default bg-subtle">
                  {["Reference", "Date", "Method", "Amount", "Status"].map((h) => (
                    <th key={h} className="px-5 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-default">
                {payouts.map((p) => (
                  <tr key={p.payout_id} className="hover:bg-subtle">
                    <td className="px-5 py-3 font-mono text-xs font-bold text-text-primary">{p.payout_id}</td>
                    <td className="px-5 py-3 font-mono text-xs text-text-secondary">{new Date(p.payout_date).toLocaleDateString()}</td>
                    <td className="px-5 py-3 text-text-secondary">{p.method}</td>
                    <td className="px-5 py-3"><GrabPriceTag amount={p.amount} size="sm" /></td>
                    <td className="px-5 py-3">
                      <GrabBadge tone={p.status === "paid" ? "success" : p.status === "failed" ? "danger" : "warning"}>
                        {p.status}
                      </GrabBadge>
                    </td>
                  </tr>
                ))}
                {payouts.length === 0 && !isLoading && (
                  <tr><td colSpan={5} className="py-12 text-center text-sm text-text-muted">No payouts yet.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </GrabCard>
    </DashboardShell>
  );
}
