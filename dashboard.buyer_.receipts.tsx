import { createFileRoute } from "@tanstack/react-router";
import { Download, ReceiptText } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { BUYER_NAV_GROUPS, BUYER_USER } from "@/components/dashboard/buyer-nav";
import { useOrders } from "@/hooks/use-api";
import { GrabCard, GrabPriceTag, GrabBadge, GrabButton, GrabStatCard } from "@/components/grab";

export const Route = createFileRoute("/dashboard/buyer_/receipts")({
  head: () => ({ meta: [{ title: "Receipts — GrabIT" }] }),
  component: BuyerReceipts,
});

function BuyerReceipts() {
  const { data: ordersPage } = useOrders();
  const orders = ordersPage?.results ?? [];
  const paidOrders = orders.filter((o) => o.status === "completed");
  const total = paidOrders.reduce((s, o) => s + o.total, 0);

  return (
    <DashboardShell
      title="Receipts"
      subtitle="Download invoices for any past order."
      role="Buyer"
      user={BUYER_USER}
      groups={BUYER_NAV_GROUPS}
      actions={
        <GrabButton variant="secondary">
          <Download /> Download all (PDF)
        </GrabButton>
      }
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <GrabStatCard
          code="RCT"
          label="Receipts"
          value={String(paidOrders.length)}
          icon={<ReceiptText />}
        />
        <GrabStatCard
          code="PAID"
          label="Total paid"
          value={
            <>
              <span className="grab-num">{total.toLocaleString()}</span>{" "}
              <span className="text-sm font-mono text-text-muted">XAF</span>
            </>
          }
          tone="primary"
        />
        <GrabStatCard
          code="ORD"
          label="Total orders"
          value={String(orders.length)}
        />
      </div>

      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="RECEIPTS · ALL" title="All receipts" />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-default bg-subtle">
                <th className="px-5 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Receipt</th>
                <th className="px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Date</th>
                <th className="px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Shop</th>
                <th className="px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Amount</th>
                <th className="px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Status</th>
                <th className="px-5 py-2 text-right font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">PDF</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-default">
              {paidOrders.map((o) => (
                <tr key={o.order_id} className="hover:bg-subtle">
                  <td className="px-5 py-3 font-mono text-xs font-bold text-text-primary">{o.order_id}</td>
                  <td className="px-3 py-3 font-mono text-xs text-text-secondary">{o.placed_at.slice(0, 10)}</td>
                  <td className="px-3 py-3 text-text-secondary">{o.shop_name}</td>
                  <td className="px-3 py-3"><GrabPriceTag amount={o.total} size="sm" /></td>
                  <td className="px-3 py-3"><GrabBadge tone="success">Paid</GrabBadge></td>
                  <td className="px-5 py-3 text-right">
                    <button
                      onClick={() => toast.success(`Downloading ${o.order_id}.pdf`)}
                      aria-label="Download"
                      className="grid h-7 w-7 place-items-center rounded-sm border border-default text-text-secondary hover:text-text-primary"
                    >
                      <Download className="h-3.5 w-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
              {paidOrders.length === 0 && (
                <tr><td colSpan={6} className="px-5 py-12 text-center text-text-muted">No completed orders yet.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </GrabCard>
    </DashboardShell>
  );
}

