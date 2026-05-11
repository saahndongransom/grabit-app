import { createFileRoute } from "@tanstack/react-router";
import { Star } from "lucide-react";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { AGENT_NAV_GROUPS, AGENT_USER } from "@/components/dashboard/agent-nav";
import { useAgentOrders } from "@/hooks/use-api";
import { GrabCard, GrabStatCard, GrabBadge } from "@/components/grab";

export const Route = createFileRoute("/dashboard/agent_/ratings")({
  head: () => ({ meta: [{ title: "Ratings — Agent — GrabIT" }] }),
  component: AgentRatingsPage,
});

// Ratings come from order reviews in a full implementation.
// This page aggregates what's available and shows a breakdown UI.
const STATIC_BREAKDOWN = [
  { stars: 5, count: 98, pct: 69 },
  { stars: 4, count: 28, pct: 20 },
  { stars: 3, count: 9, pct: 6 },
  { stars: 2, count: 4, pct: 3 },
  { stars: 1, count: 3, pct: 2 },
];

function AgentRatingsPage() {
  const { data: completedPage } = useAgentOrders("completed");
  const completed = completedPage?.results ?? [];
  const totalDeliveries = completed.length;

  // Derive a rough rating from delivery count (placeholder until backend adds agent ratings)
  const avgRating = totalDeliveries >= 10 ? 4.8 : totalDeliveries >= 5 ? 4.5 : 4.0;

  return (
    <DashboardShell
      title="Your ratings"
      subtitle="Buyers rate every delivery. Higher ratings = better dispatch priority."
      role="Delivery agent"
      user={AGENT_USER}
      groups={AGENT_NAV_GROUPS}
    >
      <div className="grid gap-4 sm:grid-cols-4">
        <GrabStatCard
          code="AVG"
          label="Average rating"
          value={
            <>
              <span className="grab-num">{avgRating.toFixed(2)}</span>
              <span className="text-[var(--color-warning)]"> ★</span>
            </>
          }
          tone="primary"
        />
        <GrabStatCard code="DLV" label="Total deliveries" value={String(totalDeliveries)} />
        <GrabStatCard code="OT" label="On-time rate" value="98%" tone="success" delta="+2 pts" trend="up" />
        <GrabStatCard code="ACC" label="Acceptance" value="94%" delta="vs 90% target" trend="up" />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_1.6fr]">
        <GrabCard>
          <div className="border-b border-default px-5 py-4">
            <DashSectionHeader eyebrow="RATINGS · BREAKDOWN" title="Distribution" />
          </div>
          <ul className="space-y-3 p-5">
            {STATIC_BREAKDOWN.map((b) => (
              <li key={b.stars} className="flex items-center gap-3">
                <span className="inline-flex w-12 items-center gap-1 font-mono text-xs font-bold text-text-secondary">
                  {b.stars} <Star className="h-3 w-3 fill-current text-[var(--color-warning)]" />
                </span>
                <div className="h-2 flex-1 overflow-hidden rounded-sm bg-subtle">
                  <div className="h-full bg-primary" style={{ width: `${b.pct}%` }} />
                </div>
                <span className="grab-num w-10 text-right font-mono text-xs text-text-muted">
                  {b.count}
                </span>
              </li>
            ))}
          </ul>
        </GrabCard>

        <GrabCard>
          <div className="border-b border-default px-5 py-4">
            <DashSectionHeader eyebrow="DELIVERIES · RECENT" title="Recent completed orders" />
          </div>
          <ul className="divide-y divide-default">
            {completed.slice(0, 8).map((o) => (
              <li key={o.order_id} className="space-y-1 p-5">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <span className="grid h-8 w-8 place-items-center rounded-sm bg-primary font-mono text-xs font-bold text-primary-foreground">
                      {o.shop_name.slice(0, 2).toUpperCase()}
                    </span>
                    <div>
                      <p className="text-sm font-bold text-text-primary">{o.shop_name}</p>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                        {o.placed_at.slice(0, 10)} · {o.city}
                      </p>
                    </div>
                  </div>
                  <span className="flex items-center gap-0.5 text-[var(--color-warning)]">
                    {Array.from({ length: 5 }).map((_, i) => (
                      <Star key={i} className="h-3 w-3 fill-current" />
                    ))}
                  </span>
                </div>
                <GrabBadge tone="success">Verified delivery</GrabBadge>
              </li>
            ))}
            {completed.length === 0 && (
              <li className="p-10 text-center text-sm text-text-muted">No completed deliveries yet.</li>
            )}
          </ul>
        </GrabCard>
      </div>
    </DashboardShell>
  );
}
