import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Search, Ban } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { ADMIN_NAV_GROUPS, ADMIN_USER } from "@/components/dashboard/admin-nav";
import { adminBeforeLoad } from "@/config/admin-routes";
import { useAdminUsers, usePatchAdminUser, useAdminStats } from "@/hooks/use-api";
import { GrabCard, GrabBadge, GrabStatCard, GrabSegmented, GrabButton } from "@/components/grab";

export const Route = createFileRoute("/internal/console-7f3a9b2c4e8d1a6f_/users")({
  head: () => ({ meta: [{ title: "Users — Console" }, { name: "robots", content: "noindex" }] }),
  beforeLoad: adminBeforeLoad,
  component: UsersPage,
});

const TABS = [{ value: "", label: "All" }, { value: "buyer", label: "Buyers" }, { value: "vendor", label: "Vendors" }, { value: "agent", label: "Agents" }] as const;

function UsersPage() {
  const [tab, setTab] = useState("");
  const [q, setQ] = useState("");
  const { data: stats } = useAdminStats();
  const { data: users, isLoading } = useAdminUsers({ ...(tab ? { role: tab } : {}), ...(q ? { q } : {}) });
  const patchUser = usePatchAdminUser();

  return (
    <DashboardShell title="Users" subtitle="All registered accounts on GrabIT." role="Administrator" user={ADMIN_USER} groups={ADMIN_NAV_GROUPS}>
      <div className="grid gap-4 sm:grid-cols-4">
        <GrabStatCard code="TOT" label="Total users" value={String(stats?.total_users ?? 0)} tone="primary" />
        <GrabStatCard code="VND" label="Vendors" value={String(stats?.total_vendors ?? 0)} />
        <GrabStatCard code="BUY" label="Buyers" value={String(stats?.total_buyers ?? 0)} />
        <GrabStatCard code="AGT" label="Agents" value={String(stats?.total_agents ?? 0)} />
      </div>

      <GrabCard>
        <div className="flex flex-wrap items-center gap-3 p-4">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search username or email…"
              className="h-9 w-full rounded-md border border-default bg-surface pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted grab-focus" />
          </div>
          <GrabSegmented value={tab} onChange={(v) => setTab(v as string)} options={TABS.map((t) => ({ value: t.value, label: t.label }))} />
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-default bg-subtle">
                {["Username", "Email", "Role", "Joined", "Status", ""].map((h) => (
                  <th key={h} className="px-4 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-default">
              {isLoading && <tr><td colSpan={6} className="px-4 py-10 text-center text-text-muted">Loading…</td></tr>}
              {(users ?? []).map((u) => (
                <tr key={u.id} className="hover:bg-subtle">
                  <td className="px-4 py-3 font-bold text-text-primary">{u.username}</td>
                  <td className="px-4 py-3 text-text-secondary">{u.email}</td>
                  <td className="px-4 py-3"><GrabBadge tone="info">{u.role}</GrabBadge></td>
                  <td className="px-4 py-3 font-mono text-xs text-text-muted">{u.date_joined?.slice(0, 10)}</td>
                  <td className="px-4 py-3"><GrabBadge tone={u.is_active ? "success" : "danger"}>{u.is_active ? "Active" : "Suspended"}</GrabBadge></td>
                  <td className="px-4 py-3 text-right">
                    <GrabButton size="sm" variant="ghost"
                      onClick={() => patchUser.mutate({ id: u.id, data: { is_active: !u.is_active } })}>
                      <Ban className="h-3.5 w-3.5" /> {u.is_active ? "Suspend" : "Restore"}
                    </GrabButton>
                  </td>
                </tr>
              ))}
              {!isLoading && (users ?? []).length === 0 && (
                <tr><td colSpan={6} className="px-4 py-10 text-center text-text-muted">No users found.</td></tr>
              )}
            </tbody>
          </table>
        </div>
      </GrabCard>
    </DashboardShell>
  );
}
