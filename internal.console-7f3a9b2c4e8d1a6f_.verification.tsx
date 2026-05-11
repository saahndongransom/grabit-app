import { createFileRoute } from "@tanstack/react-router";
import { Check, X, BadgeCheck } from "lucide-react";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { ADMIN_NAV_GROUPS, ADMIN_USER } from "@/components/dashboard/admin-nav";
import { adminBeforeLoad } from "@/config/admin-routes";
import { useAdminVerificationQueue, useVerifyShop, useAdminStats } from "@/hooks/use-api";
import { GrabCard, GrabBadge, GrabStatCard, GrabButton } from "@/components/grab";

export const Route = createFileRoute("/internal/console-7f3a9b2c4e8d1a6f_/verification")({
  head: () => ({ meta: [{ title: "Verification — Console" }, { name: "robots", content: "noindex" }] }),
  beforeLoad: adminBeforeLoad,
  component: VerificationPage,
});

function VerificationPage() {
  const { data: queue, isLoading } = useAdminVerificationQueue();
  const { data: stats } = useAdminStats();
  const verifyMutation = useVerifyShop();
  const items = queue ?? [];

  return (
    <DashboardShell title="KYC verification" subtitle="Review shop documents and approve or reject." role="Administrator" user={ADMIN_USER} groups={ADMIN_NAV_GROUPS}>
      <div className="grid gap-4 sm:grid-cols-3">
        <GrabStatCard code="PND" label="Pending review" value={String(items.length)} tone={items.length > 0 ? "warning" : "success"} />
        <GrabStatCard code="ACT" label="Active shops" value={String(stats?.active_shops ?? 0)} />
        <GrabStatCard code="KYC" label="Total pending KYC" value={String(stats?.pending_kyc ?? 0)} />
      </div>

      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="KYC · QUEUE" title="Pending verifications" />
        </div>
        <div className="divide-y divide-default">
          {isLoading && <div className="p-10 text-center text-text-muted">Loading…</div>}
          {items.map((item) => (
            <div key={item.shop_id} className="space-y-4 p-5">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div>
                  <div className="flex items-center gap-2">
                    <BadgeCheck className="h-4 w-4 text-text-muted" />
                    <p className="text-sm font-bold text-text-primary">{item.shop_name}</p>
                  </div>
                  <p className="font-mono text-[10px] text-text-muted">@{item.shop_handle} · owner: {item.owner} · submitted {item.submitted_at.slice(0, 10)}</p>
                </div>
                <div className="flex gap-2">
                  <GrabButton size="sm" onClick={() => verifyMutation.mutate({ shopId: item.shop_id, action: "approve" })} disabled={verifyMutation.isPending}>
                    <Check className="h-3.5 w-3.5" /> Approve
                  </GrabButton>
                  <GrabButton size="sm" variant="secondary" onClick={() => verifyMutation.mutate({ shopId: item.shop_id, action: "reject" })} disabled={verifyMutation.isPending}>
                    <X className="h-3.5 w-3.5" /> Reject
                  </GrabButton>
                </div>
              </div>
              <div className="flex flex-wrap gap-2">
                {item.documents.map((doc, i) => (
                  <GrabBadge key={i} tone="info">{doc.doc_type ?? `Document ${i + 1}`}</GrabBadge>
                ))}
                {item.documents.length === 0 && <span className="text-xs text-text-muted">No documents uploaded.</span>}
              </div>
            </div>
          ))}
          {!isLoading && items.length === 0 && (
            <div className="p-10 text-center text-sm text-text-muted">No pending verifications.</div>
          )}
        </div>
      </GrabCard>
    </DashboardShell>
  );
}
