import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { BadgeCheck, Upload, CheckCircle2, Clock, AlertCircle, FileText, Building2, User, ShieldCheck, X, Loader2 } from "lucide-react";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { VENDOR_NAV_GROUPS, VENDOR_USER } from "@/components/dashboard/vendor-nav";
import { useKYCDocs, useSubmitKYC } from "@/hooks/use-api";
import { GrabCard, GrabButton, GrabBadge, GrabStatCard } from "@/components/grab";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/vendor_/verification")({
  head: () => ({ meta: [{ title: "Verification — Vendor — GrabIT" }] }),
  component: VendorVerificationPage,
});

const REQUIRED_DOCS = [
  { type: "identity", label: "National ID / Passport" },
  { type: "address",  label: "Proof of address (utility bill)" },
  { type: "business", label: "Business registration" },
];

const STATUS_CONFIG = {
  approved:      { label: "Approved",      icon: CheckCircle2, tone: "text-[var(--color-success)]" },
  pending:       { label: "Under review",  icon: Clock,        tone: "text-[var(--color-warning)]" },
  not_submitted: { label: "Not submitted", icon: AlertCircle,  tone: "text-text-muted" },
  rejected:      { label: "Rejected",      icon: X,            tone: "text-[var(--color-error,#e74c3c)]" },
} as const;

const DOC_ICONS: Record<string, typeof User> = {
  identity: User,
  address: FileText,
  business: Building2,
};

function VendorVerificationPage() {
  const { data: docs, isLoading } = useKYCDocs();
  const { mutate: submitDoc, isPending } = useSubmitKYC();

  const uploadedDocs = docs ?? [];
  const approvedCount = uploadedDocs.filter((d) => d.status === "approved").length;
  const allApproved = uploadedDocs.length >= REQUIRED_DOCS.length &&
    uploadedDocs.every((d) => d.status === "approved");

  const handleUpload = (docType: string, label: string) => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".pdf,.jpg,.jpeg,.png";
    input.onchange = () => {
      const file = input.files?.[0];
      if (!file) return;
      const fd = new FormData();
      fd.append("doc_type", docType);
      fd.append("label", label);
      fd.append("file", file);
      submitDoc(fd);
    };
    input.click();
  };

  return (
    <DashboardShell
      title="Verification & KYC"
      subtitle="Upload all 3 documents to unlock payouts and the Verified badge."
      role="Vendor"
      user={VENDOR_USER}
      groups={VENDOR_NAV_GROUPS}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <GrabStatCard
          code="DOC"
          label="Documents submitted"
          value={`${uploadedDocs.length} / ${REQUIRED_DOCS.length}`}
        />
        <GrabStatCard
          code="APR"
          label="Approved"
          value={String(approvedCount)}
          tone="success"
        />
        <GrabStatCard
          code="STS"
          label="Verified status"
          value={allApproved ? "Verified" : "Pending"}
          tone={allApproved ? "success" : "warning"}
        />
      </div>

      {allApproved && (
        <GrabCard tone="primary" rail>
          <div className="flex items-center gap-4 p-5">
            <ShieldCheck className="h-8 w-8 text-text-brand" />
            <div>
              <p className="font-bold text-text-primary">Your shop is fully verified</p>
              <p className="text-sm text-text-secondary">
                You have the Verified badge and full payout access.
              </p>
            </div>
            <GrabBadge tone="success" className="ml-auto">✓ Verified</GrabBadge>
          </div>
        </GrabCard>
      )}

      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <DashSectionHeader
            eyebrow="KYC · DOCUMENTS"
            title="Required documents"
            description="Upload all 3 to complete verification."
          />
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center gap-2 p-16 text-text-muted">
            <Loader2 className="h-5 w-5 animate-spin" /> Loading…
          </div>
        ) : (
          <div className="divide-y divide-default">
            {REQUIRED_DOCS.map((required) => {
              // Find if this doc type has been uploaded
              const uploaded = uploadedDocs.find((d) => d.doc_type === required.type);
              const status = (uploaded?.status ?? "not_submitted") as keyof typeof STATUS_CONFIG;
              const cfg = STATUS_CONFIG[status];
              const StatusIcon = cfg.icon;
              const DocIcon = DOC_ICONS[required.type] ?? FileText;
              const canUpload = !uploaded || status === "rejected";

              return (
                <div key={required.type} className="flex items-center gap-4 px-5 py-4">
                  <DocIcon className="h-4 w-4 shrink-0 text-text-muted" />
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-text-primary">{required.label}</p>
                    {uploaded && (
                      <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                        {uploaded.doc_type}
                      </p>
                    )}
                  </div>
                  <span className={cn(
                    "inline-flex items-center gap-1 font-mono text-[10px] uppercase tracking-wider",
                    cfg.tone
                  )}>
                    <StatusIcon className="h-3 w-3" /> {cfg.label}
                  </span>
                  {canUpload && (
                    <GrabButton
                      size="sm"
                      variant={uploaded ? "secondary" : "solid"}
                      disabled={isPending}
                      onClick={() => handleUpload(required.type, required.label)}
                    >
                      <Upload className="h-3.5 w-3.5" />
                      {uploaded ? "Re-upload" : "Upload"}
                    </GrabButton>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </GrabCard>
    </DashboardShell>
  );
}
