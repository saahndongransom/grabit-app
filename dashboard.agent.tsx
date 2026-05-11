import { createFileRoute } from "@tanstack/react-router";
import { Truck, Wallet, Package, Clock, Navigation, Star } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell, DashSectionHeader, DashAlert } from "@/components/dashboard/DashboardShell";
import { AGENT_NAV_GROUPS, AGENT_USER } from "@/components/dashboard/agent-nav";
import { useAgentStats, useAgentOrders } from "@/hooks/use-api";
import { GrabStatCard, GrabStatusPill, GrabButton, GrabCard, GrabPriceTag } from "@/components/grab";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/agent")({
  head: () => ({ meta: [{ title: "Agent dashboard — GrabIT" }] }),
  component: AgentDashboard,
});

function AgentDashboard() {
  const { data: stats } = useAgentStats();
  const { data: activePage } = useAgentOrders("in_transit");
  const { data: preparingPage } = useAgentOrders("preparing");

  const activeOrders = [...(activePage?.results ?? []), ...(preparingPage?.results ?? [])];
  const nextPickup = activeOrders[0];

  const actions = (
    <>
      <GrabButton variant="secondary">
        <Navigation /> Open route
      </GrabButton>
      <GrabButton onClick={() => toast.success("Status set to online")}>Go online</GrabButton>
    </>
  );

  return (
    <DashboardShell
      title={`Hello ${AGENT_USER.name.split(" ")[0]}`}
      subtitle="Today's run · your assigned zone"
      role="Delivery agent"
      user={AGENT_USER}
      groups={AGENT_NAV_GROUPS}
      actions={actions}
      alert={
        activeOrders.length > 0 ? (
          <DashAlert
            tone="info"
            title={`${activeOrders.length} active assignment${activeOrders.length > 1 ? "s" : ""}`}
            description={
              nextPickup
                ? `Next: order ${nextPickup.order_id} → ${nextPickup.city}`
                : "Check your assignments tab."
            }
            action={
              <GrabButton variant="secondary">
                <Clock /> View schedule
              </GrabButton>
            }
          />
        ) : undefined
      }
    >
      {/* KPI cluster */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <GrabStatCard
          code="DLV"
          label="Today's deliveries"
          value={String(stats?.today_deliveries ?? 0)}
          tone="primary"
          icon={<Truck />}
          spark={[2, 3, 4, 3, 5, 4, stats?.today_deliveries ?? 0]}
        />
        <GrabStatCard
          code="WK"
          label="Deliveries (week)"
          icon={<Package />}
          value={String(stats?.week_deliveries ?? 0)}
        />
        <GrabStatCard
          code="ERN"
          label="Earnings (week)"
          icon={<Wallet />}
          value={
            <>
              <span className="grab-num">{(stats?.week_earnings ?? 0).toLocaleString()}</span>{" "}
              <span className="text-sm font-mono text-text-muted">XAF</span>
            </>
          }
        />
        <GrabStatCard
          code="ACT"
          label="Active now"
          icon={<Star />}
          value={String(stats?.active_assignments ?? 0)}
        />
      </div>

      {/* Active assignments preview */}
      {activeOrders.length > 0 && (
        <GrabCard>
          <div className="flex items-center justify-between border-b border-default px-5 py-4">
            <DashSectionHeader eyebrow="QUEUE · ACTIVE" title="Active assignments" />
          </div>
          <div className="divide-y divide-default">
            {activeOrders.slice(0, 5).map((o) => (
              <div key={o.order_id} className="flex flex-wrap items-center gap-4 p-5">
                <div className="min-w-0 flex-1">
                  <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">
                    {o.order_id}
                  </span>
                  <p className="text-sm font-bold text-text-primary">{o.shop_name}</p>
                  <p className="text-xs text-text-muted">{o.city}</p>
                </div>
                <GrabPriceTag amount={o.total} size="sm" />
                <GrabStatusPill status={o.status} />
              </div>
            ))}
          </div>
        </GrabCard>
      )}

      {/* Cash reconciliation */}
      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <DashSectionHeader
            eyebrow="CASH · END OF DAY"
            title="Cash on delivery reconciliation"
            description="Cash collected today vs platform records."
          />
        </div>
        <div className="grid gap-px bg-default sm:grid-cols-4">
          {[
            { label: "Deliveries today", value: stats?.today_deliveries ?? 0, unit: "orders", tone: "default" },
            { label: "Active assignments", value: stats?.active_assignments ?? 0, unit: "orders", tone: "default" },
            { label: "Week deliveries", value: stats?.week_deliveries ?? 0, unit: "orders", tone: "success" },
            { label: "Week earnings", value: stats?.week_earnings ?? 0, unit: "XAF", tone: "primary" },
          ].map((m) => (
            <div key={m.label} className={cn("bg-card p-5")}>
              <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                {m.label}
              </p>
              <p
                className={cn(
                  "mt-1 grab-num text-xl font-bold",
                  m.tone === "success" && "text-[var(--color-success)]",
                  m.tone === "primary" && "text-[var(--color-primary)]",
                  m.tone === "default" && "text-text-primary",
                )}
              >
                {m.value.toLocaleString()}{" "}
                <span className="font-mono text-xs text-text-muted">{m.unit}</span>
              </p>
            </div>
          ))}
        </div>
      </GrabCard>
    </DashboardShell>
  );
}
