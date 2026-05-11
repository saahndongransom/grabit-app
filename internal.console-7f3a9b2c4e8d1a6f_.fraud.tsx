import { createFileRoute } from "@tanstack/react-router";
import { Flag } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { ADMIN_NAV_GROUPS, ADMIN_USER } from "@/components/dashboard/admin-nav";
import { adminBeforeLoad } from "@/config/admin-routes";
import { useAdminFraud, usePatchAdminUser } from "@/hooks/use-api";
import { GrabCard, GrabBadge, GrabStatCard, GrabButton } from "@/components/grab";

export const Route = createFileRoute("/internal/console-7f3a9b2c4e8d1a6f_/fraud")({
  head: () => ({ meta: [{ title: "Fraud signals — Console" }, { name: "robots", content: "noindex" }] }),
  beforeLoad: adminBeforeLoad,
  component: FraudPage,
});

function FraudPage() {
  const { data: fraud, isLoading } = useAdminFraud();
  const patchUser = usePatchAdminUser();
  const flagged = fraud?.flagged_users ?? [];

  return (
    <DashboardShell title="Fraud signals" subtitle="Users with anomalous payment patterns." role="Administrator" user={ADMIN_USER} groups={ADMIN_NAV_GROUPS}>
      <div className="grid gap-4 sm:grid-cols-3">
        <GrabStatCard code="FLG" label="Flagged users" value={String(flagged.length)} tone={flagged.length > 0 ? "danger" : "success"} icon={<Flag />} />
        <GrabStatCard code="THR" label="Failure threshold" value="3 failures" />
        <GrabStatCard code="ACT" label="Auto-action" value="None — manual review" />
      </div>

      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="FRAUD · FLAGS" title="Flagged accounts"
            description="Users with 3 or more failed payments." />
        </div>
        <div className="divide-y divide-default">
          {isLoading && <div className="p-10 text-center text-text-muted">Scanning…</div>}
          {flagged.map((u) => (
            <div key={u["order__buyer__id"]} className="flex flex-wrap items-center gap-4 p-5">
              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold text-text-primary">{u["order__buyer__username"]}</p>
                <p className="font-mono text-[10px] text-text-muted">User ID: {u["order__buyer__id"]}</p>
              </div>
              <GrabBadge tone="danger">{u.failures} failed payments</GrabBadge>
              <div className="flex gap-2">
                <GrabButton size="sm" variant="ghost" onClick={() => toast.success("Investigation started")}>
                  Investigate
                </GrabButton>
                <GrabButton size="sm" variant="secondary"
                  onClick={() => patchUser.mutate({ id: u["order__buyer__id"], data: { is_active: false } })}>
                  Suspend
                </GrabButton>
              </div>
            </div>
          ))}
          {!isLoading && flagged.length === 0 && (
            <div className="p-10 text-center text-sm text-text-muted">No flagged users — platform looks clean.</div>
          )}
        </div>
      </GrabCard>
    </DashboardShell>
  );
}
