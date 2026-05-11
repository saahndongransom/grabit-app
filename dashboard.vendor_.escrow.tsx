import { createFileRoute } from "@tanstack/react-router";
import { ShieldCheck, Clock, Loader2 } from "lucide-react";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { VENDOR_NAV_GROUPS, VENDOR_USER } from "@/components/dashboard/vendor-nav";
import { useOrders } from "@/hooks/use-api";
import { GrabCard, GrabStatCard, GrabPriceTag, GrabBadge } from "@/components/grab";

export const Route = createFileRoute("/dashboard/vendor_/escrow")({
  head: () => ({ meta: [{ title: "Escrow — Vendor — GrabIT" }] }),
  component: VendorEscrowPage,
});

function VendorEscrowPage() {
  const { data, isLoading } = useOrders();
  const orders = data?.results ?? [];
  const held = orders.filter((o) => ["paid_escrow", "preparing", "picked_up", "in_transit", "delivered_confirm"].includes(o.status));
  const totalHeld = held.reduce((s, o) => s + o.total, 0);
  const released = orders.filter((o) => o.status === "completed");
  const totalReleased = released.reduce((s, o) => s + o.total, 0);

  return (
    <DashboardShell
      title="Escrow"
      subtitle="Funds held by GrabIT until buyers confirm delivery."
      role="Vendor"
      user={VENDOR_USER}
      groups={VENDOR_NAV_GROUPS}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <GrabStatCard code="HLD" label="Currently held" tone="warning"
          value={<><span className="grab-num">{totalHeld.toLocaleString()}</span>{" "}<span className="text-sm font-mono text-text-muted">XAF</span></>} />
        <GrabStatCard code="REL" label="Released this month" tone="success"
          value={<><span className="grab-num">{totalReleased.toLocaleString()}</span>{" "}<span className="text-sm font-mono text-text-muted">XAF</span></>} />
        <GrabStatCard code="CNT" label="Active escrow orders" value={String(held.length)} />
      </div>

      <GrabCard>
        <div className="flex items-center justify-between border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="ESCROW · ACTIVE HOLDS" title="Funds in escrow" />
          <div className="flex items-center gap-2 text-xs text-text-secondary"><ShieldCheck className="h-4 w-4 text-text-brand" /> Secured by GrabIT</div>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center p-16 gap-2 text-text-muted"><Loader2 className="h-5 w-5 animate-spin" /> Loading…</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-default bg-subtle">
                  {["Order", "Buyer", "Total", "Status", "Days held"].map((h) => (
                    <th key={h} className="px-5 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-default">
                {held.map((o) => {
                  const days = Math.floor((Date.now() - new Date(o.placed_at).getTime()) / 86400000);
                  return (
                    <tr key={o.order_id} className="hover:bg-subtle">
                      <td className="px-5 py-3 font-mono text-xs font-bold text-text-primary">{o.order_id}</td>
                      <td className="px-5 py-3 text-text-secondary">{o.buyer_name}</td>
                      <td className="px-5 py-3"><GrabPriceTag amount={o.total} size="sm" /></td>
                      <td className="px-5 py-3"><GrabBadge tone={o.status === "delivered_confirm" ? "success" : "warning"}>{o.status.replace(/_/g, " ")}</GrabBadge></td>
                      <td className="px-5 py-3">
                        <span className="inline-flex items-center gap-1 font-mono text-xs text-text-secondary">
                          <Clock className="h-3 w-3" /> {days}d
                        </span>
                      </td>
                    </tr>
                  );
                })}
                {held.length === 0 && (
                  <tr><td colSpan={5} className="py-12 text-center text-sm text-text-muted">No active escrow holds.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </GrabCard>
    </DashboardShell>
  );
}
