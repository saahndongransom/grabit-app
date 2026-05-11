import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search, Download, Printer, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { VENDOR_NAV_GROUPS, VENDOR_USER } from "@/components/dashboard/vendor-nav";
import { useOrders, useUpdateOrderStatus } from "@/hooks/use-api";
import {
  GrabButton, GrabCard, GrabPriceTag, GrabStatusPill, GrabSegmented, GrabBadge,
} from "@/components/grab";

export const Route = createFileRoute("/dashboard/vendor_/orders")({
  head: () => ({ meta: [{ title: "Orders — Vendor — GrabIT" }] }),
  component: VendorOrders,
});

const TABS = [
  { value: "all", label: "All" },
  { value: "new", label: "New" },
  { value: "preparing", label: "Preparing" },
  { value: "fulfilled", label: "Fulfilled" },
] as const;

const STATUS_MAP: Record<string, string> = {
  awaiting_payment: "Awaiting payment",
  paid_escrow: "Paid — escrow held",
  preparing: "Preparing",
  picked_up: "Picked up",
  in_transit: "In transit",
  delivered_confirm: "Delivered — confirm",
  completed: "Completed",
  disputed: "Disputed",
};

function VendorOrders() {
  const [tab, setTab] = useState<(typeof TABS)[number]["value"]>("all");
  const [q, setQ] = useState("");
  const { data, isLoading } = useOrders();
  const { mutate: updateStatus } = useUpdateOrderStatus();

  const orders = data?.results ?? [];

  const filtered = orders.filter((o) => {
    const name = o.items[0]?.product_name ?? "";
    if (q && !name.toLowerCase().includes(q.toLowerCase()) && !o.order_id.includes(q.toUpperCase())) return false;
    if (tab === "new") return o.status === "paid_escrow";
    if (tab === "preparing") return ["preparing", "picked_up", "in_transit"].includes(o.status);
    if (tab === "fulfilled") return o.status === "completed";
    return true;
  });

  return (
    <DashboardShell
      title="Orders to fulfil"
      subtitle="Manage orders, print labels and update fulfilment status."
      role="Vendor"
      user={VENDOR_USER}
      groups={VENDOR_NAV_GROUPS}
      actions={<GrabButton variant="secondary"><Download /> Export</GrabButton>}
    >
      <GrabCard>
        <div className="flex flex-wrap items-center gap-3 p-4">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search orders…"
              className="h-9 w-full rounded-md border border-default bg-surface pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted grab-focus" />
          </div>
          <GrabSegmented value={tab} onChange={(v) => setTab(v as typeof tab)} options={TABS.map((t) => ({ value: t.value, label: t.label }))} />
        </div>
      </GrabCard>

      <GrabCard>
        <div className="flex items-center justify-between border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="ORDERS · QUEUE" title={`${filtered.length} orders`} />
          <GrabBadge tone="warning">SLA · 24h to ship</GrabBadge>
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center p-16 gap-2 text-text-muted">
            <Loader2 className="h-5 w-5 animate-spin" /> Loading orders…
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-default bg-subtle">
                  {["Order", "Product", "Buyer", "City", "Total", "Status", "Actions"].map((h) => (
                    <th key={h} className="px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-default">
                {filtered.map((o) => (
                  <tr key={o.order_id} className="hover:bg-subtle">
                    <td className="px-4 py-3 font-mono text-xs font-bold text-text-primary">{o.order_id}</td>
                    <td className="px-4 py-3 text-text-primary font-bold truncate max-w-[140px]">{o.items[0]?.product_name ?? "—"}</td>
                    <td className="px-4 py-3 text-text-secondary">{o.buyer_name}</td>
                    <td className="px-4 py-3 text-text-secondary">{o.city}</td>
                    <td className="px-4 py-3"><GrabPriceTag amount={o.total} size="sm" /></td>
                    <td className="px-4 py-3"><GrabStatusPill status={STATUS_MAP[o.status] as any ?? o.status} /></td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex gap-1">
                        <button onClick={() => toast.success(`Label printed for ${o.order_id}`)} aria-label="Print label"
                          className="grid h-7 w-7 place-items-center rounded-sm border border-default text-text-secondary hover:text-text-primary">
                          <Printer className="h-3.5 w-3.5" />
                        </button>
                        {o.status === "paid_escrow" && (
                          <GrabButton size="sm" onClick={() => updateStatus({ id: o.order_id, status: "preparing" })}>
                            Mark preparing
                          </GrabButton>
                        )}
                        {o.status === "preparing" && (
                          <GrabButton size="sm" onClick={() => updateStatus({ id: o.order_id, status: "picked_up" })}>
                            Picked up
                          </GrabButton>
                        )}
                      </div>
                    </td>
                  </tr>
                ))}
                {filtered.length === 0 && (
                  <tr><td colSpan={7} className="py-12 text-center text-sm text-text-muted">No orders match this filter.</td></tr>
                )}
              </tbody>
            </table>
          </div>
        )}
      </GrabCard>
    </DashboardShell>
  );
}
