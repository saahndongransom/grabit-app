import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Navigation, Search, Phone } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { AGENT_NAV_GROUPS, AGENT_USER } from "@/components/dashboard/agent-nav";
import { useAgentOrders } from "@/hooks/use-api";
import { GrabCard, GrabPriceTag, GrabStatusPill, GrabButton, GrabSegmented, GrabBadge } from "@/components/grab";

export const Route = createFileRoute("/dashboard/agent_/assignments")({
  head: () => ({ meta: [{ title: "Assignments — Agent — GrabIT" }] }),
  component: AgentAssignmentsPage,
});

const TABS = [
  { value: "active", label: "Active" },
  { value: "completed", label: "Completed" },
  { value: "all", label: "All" },
] as const;

function AgentAssignmentsPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]["value"]>("active");
  const [q, setQ] = useState("");

  const statusParam =
    tab === "active" ? "in_transit" : tab === "completed" ? "completed" : undefined;

  const { data: page, isLoading } = useAgentOrders(statusParam);
  const orders = page?.results ?? [];

  const filtered = orders.filter(
    (o) =>
      !q ||
      o.shop_name.toLowerCase().includes(q.toLowerCase()) ||
      o.order_id.toLowerCase().includes(q.toLowerCase()),
  );

  return (
    <DashboardShell
      title="Assignments"
      subtitle="Pickups, drop-offs and any cash on delivery."
      role="Delivery agent"
      user={AGENT_USER}
      groups={AGENT_NAV_GROUPS}
      actions={<GrabBadge tone="success">Online · accepting jobs</GrabBadge>}
    >
      <GrabCard>
        <div className="flex flex-wrap items-center gap-3 p-4">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input
              value={q}
              onChange={(e) => setQ(e.target.value)}
              placeholder="Search order or shop…"
              className="h-9 w-full rounded-md border border-default bg-surface pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted grab-focus"
            />
          </div>
          <GrabSegmented
            value={tab}
            onChange={(v) => setTab(v as typeof tab)}
            options={TABS.map((t) => ({ value: t.value, label: t.label }))}
          />
        </div>
      </GrabCard>

      <GrabCard>
        <div className="flex items-center justify-between border-b border-default px-5 py-4">
          <DashSectionHeader
            eyebrow="QUEUE · ZONE"
            title={isLoading ? "Loading…" : `${filtered.length} assignments`}
          />
        </div>
        <div className="divide-y divide-default">
          {filtered.map((o) => (
            <div key={o.order_id} className="flex flex-wrap items-center gap-4 p-5">
              <div className="min-w-0 flex-1">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">
                  {o.order_id}
                </span>
                <p className="text-sm font-bold text-text-primary">{o.shop_name}</p>
                <p className="text-xs text-text-muted">→ {o.delivery_address} · {o.city}</p>
              </div>
              <GrabPriceTag amount={o.total} size="md" />
              <GrabStatusPill status={o.status} />
              <div className="flex gap-1">
                <button
                  onClick={() => toast.success("Calling buyer")}
                  aria-label="Call buyer"
                  className="grid h-8 w-8 place-items-center rounded-sm border border-default text-text-secondary hover:text-text-primary"
                >
                  <Phone className="h-3.5 w-3.5" />
                </button>
                <GrabButton variant="secondary" size="sm">
                  <Navigation className="h-3.5 w-3.5" /> Navigate
                </GrabButton>
                <GrabButton size="sm" onClick={() => toast.success("Status updated")}>
                  Update
                </GrabButton>
              </div>
            </div>
          ))}
          {!isLoading && filtered.length === 0 && (
            <p className="p-10 text-center text-sm text-text-muted">No assignments found.</p>
          )}
        </div>
      </GrabCard>
    </DashboardShell>
  );
}
