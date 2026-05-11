import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Download, Loader2 } from "lucide-react";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { BUYER_NAV_GROUPS, BUYER_USER } from "@/components/dashboard/buyer-nav";
import { useOrders, useConfirmDelivery } from "@/hooks/use-api";
import type { OrderStatus } from "@/types/models";
import {
  GrabButton, GrabCard, GrabPriceTag, GrabStatusPill, GrabSegmented, GrabBadge, GrabEscrowTimeline,
} from "@/components/grab";

export const Route = createFileRoute("/dashboard/buyer_/orders")({
  head: () => ({ meta: [{ title: "Your orders — GrabIT" }] }),
  component: BuyerOrders,
});

const FILTERS = [
  { value: "all", label: "All" },
  { value: "active", label: "Active" },
  { value: "delivered", label: "Delivered" },
  { value: "completed", label: "Completed" },
  { value: "disputed", label: "Disputed" },
] as const;

// Map backend status → frontend OrderStatus
const STATUS_MAP: Record<string, OrderStatus> = {
  awaiting_payment: "Awaiting payment",
  paid_escrow: "Paid — escrow held",
  preparing: "Preparing",
  picked_up: "Picked up",
  in_transit: "In transit",
  delivered_confirm: "Delivered — confirm",
  completed: "Completed",
  disputed: "Disputed",
};

const ACTIVE = ["awaiting_payment", "paid_escrow", "preparing", "picked_up", "in_transit"];

function BuyerOrders() {
  const [filter, setFilter] = useState<(typeof FILTERS)[number]["value"]>("all");
  const { data, isLoading, isError } = useOrders();
  const { mutate: confirm } = useConfirmDelivery();

  const orders = data?.results ?? [];
  const filtered = orders.filter((o) => {
    if (filter === "active") return ACTIVE.includes(o.status);
    if (filter === "delivered") return o.status === "delivered_confirm";
    if (filter === "completed") return o.status === "completed";
    if (filter === "disputed") return o.status === "disputed";
    return true;
  });

  return (
    <DashboardShell
      title="Your orders"
      subtitle="Browse, track and reorder."
      role="Buyer"
      user={BUYER_USER}
      groups={BUYER_NAV_GROUPS}
      actions={<GrabButton variant="secondary"><Download /> Export CSV</GrabButton>}
    >
      <GrabCard>
        <div className="flex flex-wrap items-center gap-3 p-4">
          <GrabSegmented value={filter} onChange={(v) => setFilter(v as typeof filter)} options={FILTERS.map((f) => ({ value: f.value, label: f.label }))} />
        </div>
      </GrabCard>

      <GrabCard>
        <div className="flex items-center justify-between border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="ORDERS · RESULTS" title={`${filtered.length} orders`} />
          <GrabBadge tone="neutral">filter · {filter}</GrabBadge>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center p-16 gap-2 text-text-muted">
            <Loader2 className="h-5 w-5 animate-spin" /> Loading orders…
          </div>
        ) : isError ? (
          <div className="p-12 text-center">
            <p className="text-sm font-bold text-text-primary">Could not load orders.</p>
            <p className="mt-1 text-xs text-text-secondary">Make sure you are signed in and the backend is running.</p>
          </div>
        ) : (
          <div className="divide-y divide-default">
            {filtered.map((o) => {
              const frontStatus = STATUS_MAP[o.status] ?? (o.status as OrderStatus);
              const stepKey = ({
                "Awaiting payment": "paid", "Paid — escrow held": "paid", "Preparing": "preparing",
                "Picked up": "transit", "In transit": "transit", "Delivered — confirm": "delivered",
                "Completed": "released", "Disputed": "preparing",
              } as const)[frontStatus];
              const firstItem = o.items[0];
              return (
                <div key={o.order_id} className="space-y-3 p-5">
                  <div className="flex flex-wrap items-center gap-4">
                    <div className="h-16 w-16 rounded-sm border border-default bg-subtle flex items-center justify-center text-text-muted text-xs font-mono">IMG</div>
                    <div className="min-w-0 flex-1">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">{o.order_id} · {new Date(o.placed_at).toLocaleDateString()}</span>
                      <p className="text-sm font-bold text-text-primary">{firstItem?.product_name ?? "Order"}</p>
                      <p className="text-xs text-text-muted">qty {firstItem?.quantity ?? 1} · {o.shop_name} → {o.city}</p>
                    </div>
                    <GrabPriceTag amount={o.total} size="md" />
                    <GrabStatusPill status={frontStatus} />
                    {o.status === "delivered_confirm" && (
                      <GrabButton size="sm" onClick={() => confirm(o.order_id)}>Confirm delivery</GrabButton>
                    )}
                    <Link to="/orders/$orderId" params={{ orderId: o.order_id }}>
                      <GrabButton variant="secondary">Details</GrabButton>
                    </Link>
                  </div>
                  <div className="rounded-sm border border-default bg-subtle px-4 py-3">
                    <GrabEscrowTimeline current={stepKey} />
                  </div>
                </div>
              );
            })}
            {filtered.length === 0 && (
              <div className="p-12 text-center">
                <p className="text-sm font-bold text-text-primary">No orders match these filters.</p>
                <p className="mt-1 text-xs text-text-secondary">Try a different filter.</p>
              </div>
            )}
          </div>
        )}
      </GrabCard>
    </DashboardShell>
  );
}
