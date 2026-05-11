import { createFileRoute } from "@tanstack/react-router";
import { Activity } from "lucide-react";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { ADMIN_NAV_GROUPS, ADMIN_USER } from "@/components/dashboard/admin-nav";
import { adminBeforeLoad } from "@/config/admin-routes";
import { useAdminHealth, useAdminStats } from "@/hooks/use-api";
import { GrabCard, GrabBadge, GrabLiveDot, GrabStatCard } from "@/components/grab";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/internal/console-7f3a9b2c4e8d1a6f_/health")({
  head: () => ({ meta: [{ title: "System health — Console" }, { name: "robots", content: "noindex" }] }),
  beforeLoad: adminBeforeLoad,
  component: HealthPage,
});

function HealthPage() {
  const { data: health, isLoading } = useAdminHealth();
  const { data: stats } = useAdminStats();
  const checks = health?.checks ?? [];
  const allOk = checks.every((c) => c.status === "ok");

  return (
    <DashboardShell title="System health" subtitle="Live platform diagnostics — auto-refreshes every 30s." role="Administrator" user={ADMIN_USER} groups={ADMIN_NAV_GROUPS}>
      <div className="grid gap-4 sm:grid-cols-3">
        <GrabStatCard code="STS" label="Overall status" tone={allOk ? "success" : "danger"}
          value={<span className="flex items-center gap-2"><GrabLiveDot status={allOk ? "online" : "offline"} />{allOk ? "All systems go" : "Degraded"}</span>} />
        <GrabStatCard code="CHK" label="Checks run" value={String(checks.length)} />
        <GrabStatCard code="ODY" label="Orders today" value={String(stats?.orders_today ?? 0)} icon={<Activity />} />
      </div>

      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="HEALTH · CHECKS" title="Service status"
            description={health?.timestamp ? `Last checked: ${new Date(health.timestamp).toLocaleTimeString()}` : undefined} />
        </div>
        <ul className="divide-y divide-default">
          {isLoading && <li className="p-10 text-center text-text-muted">Running checks…</li>}
          {checks.map((c) => (
            <li key={c.service} className="flex items-center justify-between p-5">
              <div className="flex items-center gap-3">
                <GrabLiveDot status={c.status === "ok" ? "online" : "offline"} />
                <div>
                  <p className="text-sm font-bold text-text-primary">{c.service}</p>
                  {c.detail && <p className="text-xs text-text-muted">{c.detail}</p>}
                </div>
              </div>
              <div className="flex items-center gap-3">
                {c.latency_ms !== undefined && (
                  <span className="font-mono text-xs text-text-muted">{c.latency_ms}ms</span>
                )}
                <GrabBadge tone={c.status === "ok" ? "success" : "danger"}>{c.status}</GrabBadge>
              </div>
            </li>
          ))}
          {!isLoading && checks.length === 0 && (
            <li className="p-10 text-center text-text-muted">No health checks available.</li>
          )}
        </ul>
      </GrabCard>
    </DashboardShell>
  );
}
