import { createFileRoute } from "@tanstack/react-router";
import { ShieldAlert, Search } from "lucide-react";
import { useState } from "react";
import { toast } from "sonner";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { ADMIN_NAV_GROUPS, ADMIN_USER } from "@/components/dashboard/admin-nav";
import { adminBeforeLoad } from "@/config/admin-routes";
import { useAdminDisputes, useAdminStats } from "@/hooks/use-api";
import { GrabCard, GrabBadge, GrabStatCard, GrabButton, GrabSegmented } from "@/components/grab";

export const Route = createFileRoute("/internal/console-7f3a9b2c4e8d1a6f_/disputes")({
  head: () => ({ meta: [{ title: "Disputes — Console" }, { name: "robots", content: "noindex" }] }),
  beforeLoad: adminBeforeLoad,
  component: DisputesPage,
});

const TABS = [{ value: "", label: "All" }, { value: "open", label: "Open" }, { value: "resolved", label: "Resolved" }] as const;

function DisputesPage() {
  const [tab, setTab] = useState("");
  const { data: stats } = useAdminStats();
  const { data: page, isLoading } = useAdminDisputes(tab || undefined);
  const disputes = page?.results ?? [];

  return (
    <DashboardShell title="Disputes" subtitle="Buyer–seller disputes across the platform." role="Administrator" user={ADMIN_USER} groups={ADMIN_NAV_GROUPS}>
      <div className="grid gap-4 sm:grid-cols-3">
        <GrabStatCard code="OPN" label="Open disputes" value={String(stats?.open_disputes ?? 0)} tone="warning" icon={<ShieldAlert />} />
        <GrabStatCard code="TOT" label="Loaded" value={String(disputes.length)} />
        <GrabStatCard code="RES" label="Status filter" value={tab || "All"} />
      </div>

      <GrabCard>
        <div className="flex flex-wrap items-center justify-between gap-3 px-5 py-4 border-b border-default">
          <DashSectionHeader eyebrow="DISPUTES · LIST" title="All disputes" />
          <GrabSegmented value={tab} onChange={(v) => setTab(v as string)} options={TABS.map((t) => ({ value: t.value, label: t.label }))} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-default bg-subtle">
                {["ID", "Order", "Reason", "Status", "Created", ""].map((h) => (
                  <th key={h} className="px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-default">
              {isLoading && <tr><td colSpan={6} className="px-4 py-10 text-center text-text-muted">Loading…</td></tr>}
              {disputes.map((d) => (
                <tr key={d.id} className="hover:bg-subtle">
                  <td className="px-4 py-3 font-mono text-xs font-bold text-text-primary">{d.id}</td>
                  <td className="px-4 py-3 font-mono text-xs text-text-muted">{d.order}</td>
                  <td className="px-4 py-3 text-text-secondary">{d.reason}</td>
                  <td className="px-4 py-3"><GrabBadge tone={d.status === "open" ? "warning" : "success"}>{d.status}</GrabBadge></td>
                  <td className="px-4 py-3 font-mono text-xs text-text-muted">{d.created_at?.slice(0, 10)}</td>
                  <td className="px-4 py-3 text-right">
                    <GrabButton size="sm" variant="ghost" onClick={() => toast.success(`Reviewing dispute ${d.id}`)}>Review</GrabButton>
                  </td>
                </tr>
              ))}
              {!isLoading && disputes.length === 0 && (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-text-muted">No disputes found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </GrabCard>
    </DashboardShell>
  );
}
