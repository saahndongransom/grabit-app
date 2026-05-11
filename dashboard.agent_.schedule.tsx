import { createFileRoute } from "@tanstack/react-router";
import { Calendar, Clock, Package, CheckCircle2, Navigation } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { AGENT_NAV_GROUPS, AGENT_USER } from "@/components/dashboard/agent-nav";
import { useAgentOrders } from "@/hooks/use-api";
import { GrabCard, GrabBadge, GrabButton, GrabStatCard } from "@/components/grab";

export const Route = createFileRoute("/dashboard/agent_/schedule")({
  head: () => ({ meta: [{ title: "Schedule — Agent — GrabIT" }] }),
  component: AgentSchedulePage,
});

function AgentSchedulePage() {
  const { data: activePage } = useAgentOrders("in_transit");
  const { data: preparingPage } = useAgentOrders("preparing");

  const pickups = preparingPage?.results ?? [];
  const dropoffs = activePage?.results ?? [];
  const allStops = [
    ...pickups.map((o) => ({ ...o, stopType: "pickup" as const })),
    ...dropoffs.map((o) => ({ ...o, stopType: "dropoff" as const })),
  ];

  return (
    <DashboardShell
      title="Today's schedule"
      subtitle={`${new Date().toLocaleDateString("en-US", { weekday: "long", day: "numeric", month: "long" })} · your zone`}
      role="Delivery agent"
      user={AGENT_USER}
      groups={AGENT_NAV_GROUPS}
      actions={
        <GrabButton variant="secondary">
          <Calendar /> Week view
        </GrabButton>
      }
    >
      <div className="grid gap-4 sm:grid-cols-4">
        <GrabStatCard code="STP" label="Stops today" value={String(allStops.length)} tone="primary" />
        <GrabStatCard code="PCK" label="Pickups" value={String(pickups.length)} />
        <GrabStatCard code="DRP" label="Drop-offs" value={String(dropoffs.length)} />
        <GrabStatCard
          code="NXT"
          label="Next stop"
          value={allStops[0]?.city ?? "—"}
          delta={allStops[0]?.order_id ?? ""}
          trend="flat"
        />
      </div>

      <GrabCard>
        <div className="flex items-center justify-between border-b border-default px-5 py-4">
          <DashSectionHeader
            eyebrow="SCHEDULE · TODAY"
            title="All stops"
            description="Sorted by order status — pickups first, then drop-offs."
          />
          <GrabButton
            variant="secondary"
            size="sm"
            onClick={() => toast.success("Route opened in maps")}
          >
            <Navigation /> Open in maps
          </GrabButton>
        </div>
        <ol className="relative space-y-0 p-5">
          <span className="absolute left-[2.1rem] top-6 bottom-6 w-px bg-default" />
          {allStops.length === 0 && (
            <li className="py-10 text-center text-sm text-text-muted">No stops scheduled today.</li>
          )}
          {allStops.map((s, i) => {
            const tone = s.stopType === "pickup" ? "primary" : "info";
            const Icon = s.stopType === "pickup" ? Package : CheckCircle2;
            return (
              <li key={s.order_id} className="relative flex gap-4 py-4">
                <span className="z-10 grid h-9 w-9 shrink-0 place-items-center rounded-sm border border-default bg-surface text-text-secondary">
                  <Icon className="h-4 w-4" />
                </span>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-xs font-bold text-text-primary">Stop {i + 1}</span>
                    <GrabBadge tone={tone}>{s.stopType}</GrabBadge>
                  </div>
                  <p className="mt-0.5 text-sm font-bold text-text-primary">
                    {s.stopType === "pickup" ? s.shop_name : s.delivery_address}
                  </p>
                  <p className="text-xs text-text-muted">{s.city} · {s.order_id}</p>
                  <div className="mt-2 flex gap-2">
                    <GrabButton
                      size="sm"
                      variant="secondary"
                      onClick={() => toast.success(`Marked ${s.order_id} as done`)}
                    >
                      Mark done
                    </GrabButton>
                    <GrabButton size="sm" variant="ghost">
                      <Navigation /> Navigate
                    </GrabButton>
                  </div>
                </div>
              </li>
            );
          })}
        </ol>
      </GrabCard>
    </DashboardShell>
  );
}
