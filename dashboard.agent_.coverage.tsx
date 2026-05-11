import { createFileRoute } from "@tanstack/react-router";
import { MapPin, Truck } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { AGENT_NAV_GROUPS, AGENT_USER } from "@/components/dashboard/agent-nav";
import { useAgentStats, useAgentOrders } from "@/hooks/use-api";
import { GrabCard, GrabStatCard, GrabBadge, GrabButton } from "@/components/grab";

// Static zone configuration — will be dynamic once backend adds zones endpoint
const DELIVERY_ZONES = [
  { id: "dla-n", zone: "Douala North", city: "Douala", agents: 8 },
  { id: "dla-s", zone: "Douala South", city: "Douala", agents: 6 },
  { id: "dla-c", zone: "Akwa Centre", city: "Douala", agents: 12 },
  { id: "yao-c", zone: "Yaoundé Centre", city: "Yaoundé", agents: 7 },
  { id: "yao-n", zone: "Bastos & Nlongkak", city: "Yaoundé", agents: 4 },
  { id: "bam", zone: "Bamenda Ring Road", city: "Bamenda", agents: 3 },
];

export const Route = createFileRoute("/dashboard/agent_/coverage")({
  head: () => ({ meta: [{ title: "Coverage zone — Agent — GrabIT" }] }),
  component: AgentCoveragePage,
});

function AgentCoveragePage() {
  const { data: stats } = useAgentStats();
  const { data: completedPage } = useAgentOrders("completed");
  const completed = completedPage?.results ?? [];
  const thisMonth = completed.filter(
    (o) => Date.now() - new Date(o.placed_at).getTime() < 30 * 86400_000
  );

  return (
    <DashboardShell
      title="Your coverage zone"
      subtitle="Define where you accept jobs. Wider zones = more dispatches."
      role="Delivery agent"
      user={AGENT_USER}
      groups={AGENT_NAV_GROUPS}
      actions={
        <GrabButton variant="secondary" onClick={() => toast.success("Coverage saved")}>
          Save changes
        </GrabButton>
      }
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <GrabStatCard code="ZNS" label="Active zones" value="1" tone="primary" />
        <GrabStatCard
          code="DLV"
          label="Deliveries this month"
          value={String(thisMonth.length)}
          delta={thisMonth.length > 0 ? "completed" : "none yet"}
          trend="up"
        />
        <GrabStatCard code="ACT" label="Active assignments" value={String(stats?.active_assignments ?? 0)} />
      </div>

      <div className="grid gap-6 lg:grid-cols-[1.4fr_1fr]">
        <GrabCard>
          <div className="border-b border-default px-5 py-4">
            <DashSectionHeader
              eyebrow="ZONE · MAP"
              title="Your service area"
              description="Tap a neighbourhood to add or remove it."
            />
          </div>
          <div className="relative h-80 overflow-hidden bg-subtle p-4">
            <svg viewBox="0 0 400 280" className="h-full w-full">
              <defs>
                <pattern id="grid" width="20" height="20" patternUnits="userSpaceOnUse">
                  <path d="M 20 0 L 0 0 0 20" fill="none" stroke="var(--color-border)" strokeWidth="0.5" />
                </pattern>
              </defs>
              <rect width="400" height="280" fill="url(#grid)" />
              <ellipse cx="180" cy="120" rx="110" ry="75" fill="var(--color-primary)" opacity="0.15" stroke="var(--color-primary)" strokeWidth="2" strokeDasharray="4 2" />
              <circle cx="100" cy="200" r="35" fill="var(--color-info)" opacity="0.18" stroke="var(--color-info)" strokeWidth="1.5" />
              <circle cx="290" cy="190" r="40" fill="var(--color-info)" opacity="0.18" stroke="var(--color-info)" strokeWidth="1.5" />
              <g>
                <circle cx="180" cy="120" r="6" fill="var(--color-primary)" />
                <text x="190" y="115" fontSize="10" fill="var(--color-text-primary)" fontFamily="monospace" fontWeight="bold">HUB</text>
              </g>
            </svg>
          </div>
        </GrabCard>

        <GrabCard>
          <div className="border-b border-default px-5 py-4">
            <DashSectionHeader eyebrow="ZONE · DETAILS" title="Your assignment" />
          </div>
          <div className="space-y-4 p-5">
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">PRIMARY ZONE</span>
              <p className="mt-1 text-sm font-bold text-text-primary">Douala North · Akwa</p>
            </div>
            <div>
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">SECONDARY ZONES</span>
              <div className="mt-1 flex flex-wrap gap-1">
                {["Bonaberi", "Bassa"].map((z) => (
                  <GrabBadge key={z} tone="info">{z}</GrabBadge>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 border-t border-default pt-4">
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">Status</span>
                <p className="text-sm font-bold text-[var(--color-success)]">Online</p>
              </div>
              <div>
                <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">Active jobs</span>
                <p className="text-sm font-bold text-text-primary">{stats?.active_assignments ?? 0}</p>
              </div>
            </div>
          </div>
        </GrabCard>
      </div>

      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <DashSectionHeader
            eyebrow="ZONES · AVAILABLE"
            title="All GrabIT delivery zones"
            description="Add or remove zones from your dispatch pool."
          />
        </div>
        <ul className="divide-y divide-default">
          {DELIVERY_ZONES.map((z) => (
            <li key={z.id} className="flex items-center justify-between gap-3 p-4">
              <div className="flex items-center gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-sm border border-default bg-subtle text-text-secondary">
                  <MapPin className="h-4 w-4" />
                </span>
                <div>
                  <p className="text-sm font-bold text-text-primary">{z.zone}</p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                    {z.city} · {z.agents} active agents
                  </p>
                </div>
              </div>
              <GrabButton variant="ghost" size="sm" onClick={() => toast.success(`Toggled ${z.zone}`)}>
                <Truck /> {z.id === "dla-n" ? "Active" : "Add"}
              </GrabButton>
            </li>
          ))}
        </ul>
      </GrabCard>
    </DashboardShell>
  );
}
