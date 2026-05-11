import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Upload, ArrowLeft, ShieldAlert, X, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { DISPUTE_REASONS } from "@/data/dashboard";
import { useOrders, useCreateDispute } from "@/hooks/use-api";
import {
  GrabButton, GrabCard, GrabField, GrabInput, GrabTextarea, GrabBadge,
} from "@/components/grab";
import { cn } from "@/lib/utils";

type Search = { orderId?: string };

export const Route = createFileRoute("/disputes/new")({
  head: () => ({
    meta: [{ title: "Raise a dispute — GrabIT" }, { name: "robots", content: "noindex" }],
  }),
  validateSearch: (s: Record<string, unknown>): Search => ({
    orderId: typeof s.orderId === "string" ? s.orderId : undefined,
  }),
  component: NewDispute,
});

function NewDispute() {
  const navigate = useNavigate();
  const { orderId } = Route.useSearch();
  const { data: ordersData } = useOrders();
  const { mutate: createDispute, isPending } = useCreateDispute();

  const orders = ordersData?.results ?? [];
  const order = orders.find((o) => o.order_id === orderId) ?? orders[0];

  const [reason, setReason] = useState<string>(DISPUTE_REASONS[0]);
  const [evidenceFiles, setEvidenceFiles] = useState<File[]>([]);

  const handleFileSelect = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".jpg,.jpeg,.png,.mp4,.pdf";
    input.multiple = true;
    input.onchange = () => {
      const files = Array.from(input.files ?? []);
      setEvidenceFiles((prev) => [...prev, ...files].slice(0, 5));
    };
    input.click();
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!order) { toast.error("No order selected"); return; }

    const form = e.currentTarget;
    const get = (name: string) => (form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement)?.value ?? "";

    const fd = new FormData();
    fd.append("order", String(order.order_id));
    fd.append("reason", reason);
    fd.append("description", get("details"));
    fd.append("resolution", get("resolution") || "Full refund");
    evidenceFiles.forEach((file) => fd.append("evidence", file));

    createDispute(fd, {
      onSuccess: () => {
        toast.success("Dispute filed — escrow frozen. We'll respond within 48h.");
        navigate({ to: "/dashboard/buyer/orders" });
      },
    });
  };

  return (
    <PublicLayout>
      <section className="container-page max-w-3xl py-10">
        <Link to="/dashboard/buyer"
          className="inline-flex items-center gap-1 text-sm font-medium text-text-secondary hover:text-text-primary">
          <ArrowLeft className="h-4 w-4" /> Back
        </Link>

        <div className="mt-4 flex items-center gap-3">
          <span className="grid h-10 w-10 place-items-center rounded-md bg-[var(--color-warning-bg)] text-[var(--color-warning)]">
            <ShieldAlert className="h-5 w-5" />
          </span>
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">DISPUTE · NEW</span>
            <h1 className="text-3xl font-extrabold tracking-tight text-text-primary">Raise a dispute</h1>
          </div>
        </div>

        <p className="mt-3 text-sm text-text-secondary">
          Your escrow funds are <strong className="text-text-primary">frozen</strong> while we
          investigate. Most disputes are resolved within 48 hours.
        </p>

        {/* Order selector */}
        {orders.length === 0 ? (
          <GrabCard className="mt-6 border-dashed">
            <div className="p-8 text-center">
              <p className="text-sm text-text-muted">No eligible orders to dispute.</p>
            </div>
          </GrabCard>
        ) : (
          <GrabCard className="mt-6">
            <div className="border-b border-default px-4 py-3">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">ORDER</span>
            </div>
            <div className="divide-y divide-default">
              {orders.map((o) => (
                <Link key={o.order_id} to="/disputes/new" search={{ orderId: o.order_id }}
                  className={cn("flex items-center gap-4 p-4 transition-colors hover:bg-subtle",
                    o.order_id === order?.order_id && "bg-subtle")}>
                  <div className="min-w-0 flex-1">
                    <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">{o.order_id}</span>
                    <p className="text-sm font-bold text-text-primary">{o.items[0]?.product_name ?? "Order"}</p>
                    <p className="text-xs text-text-muted">{o.shop_name} · {o.city}</p>
                  </div>
                  <GrabBadge tone="warning">Escrow held</GrabBadge>
                  {o.order_id === order?.order_id && (
                    <span className="h-2 w-2 rounded-full bg-primary" />
                  )}
                </Link>
              ))}
            </div>
          </GrabCard>
        )}

        {order && (
          <form className="mt-6 space-y-6" onSubmit={handleSubmit}>
            {/* Reason */}
            <GrabCard>
              <div className="border-b border-default px-5 py-4">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">STEP 1 · REASON</span>
                <h2 className="mt-0.5 text-base font-bold text-text-primary">What went wrong?</h2>
              </div>
              <div className="grid gap-2 p-5 sm:grid-cols-2">
                {DISPUTE_REASONS.map((r) => (
                  <button type="button" key={r} onClick={() => setReason(r)}
                    className={cn("rounded-sm border px-4 py-3 text-left text-sm font-semibold transition-colors grab-focus",
                      reason === r
                        ? "border-primary bg-[var(--color-primary-bg,var(--color-accent))] text-text-brand"
                        : "border-default bg-surface text-text-secondary hover:border-primary")}>
                    {r}
                  </button>
                ))}
              </div>
            </GrabCard>

            {/* Details */}
            <GrabCard>
              <div className="border-b border-default px-5 py-4">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">STEP 2 · DETAILS</span>
                <h2 className="mt-0.5 text-base font-bold text-text-primary">Tell us what happened</h2>
              </div>
              <div className="space-y-5 p-5">
                <GrabField label="Describe the issue" required hint="Be specific — when, what, and how. Min 30 characters.">
                  <GrabTextarea name="details" required minLength={30} rows={5}
                    placeholder="Example: The headphones arrived with a cracked headband and the left ear cup doesn't power on." />
                </GrabField>
                <GrabField label="Resolution requested">
                  <GrabInput name="resolution" placeholder="Refund / Replacement / Partial refund" defaultValue="Full refund" />
                </GrabField>
              </div>
            </GrabCard>

            {/* Evidence */}
            <GrabCard>
              <div className="border-b border-default px-5 py-4">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">STEP 3 · EVIDENCE</span>
                <h2 className="mt-0.5 text-base font-bold text-text-primary">Upload photos or video</h2>
                <p className="mt-1 text-xs text-text-muted">Up to 5 files · JPG, PNG, MP4, PDF · 20 MB each</p>
              </div>
              <div className="space-y-3 p-5">
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                  {evidenceFiles.map((file, i) => (
                    <div key={i} className="relative aspect-square rounded-sm border border-default bg-subtle">
                      <span className="absolute inset-0 grid place-items-center text-center font-mono text-[9px] uppercase text-text-muted px-1 leading-tight">
                        {file.name.length > 12 ? file.name.slice(0, 10) + "…" : file.name}
                      </span>
                      <button type="button"
                        onClick={() => setEvidenceFiles((arr) => arr.filter((_, ix) => ix !== i))}
                        className="absolute -right-2 -top-2 grid h-5 w-5 place-items-center rounded-full bg-card border border-default text-text-muted hover:text-text-primary">
                        <X className="h-3 w-3" />
                      </button>
                    </div>
                  ))}
                  {evidenceFiles.length < 5 && (
                    <button type="button" onClick={handleFileSelect}
                      className="aspect-square rounded-sm border border-dashed border-default bg-subtle text-text-muted hover:border-primary hover:text-text-brand">
                      <Upload className="mx-auto h-4 w-4" />
                      <span className="mt-1 block font-mono text-[10px] uppercase tracking-wider">Add</span>
                    </button>
                  )}
                </div>
              </div>
            </GrabCard>

            {/* Submit */}
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-default bg-subtle p-4">
              <p className="text-xs text-text-muted">
                By submitting, you confirm that the information is accurate and funds will remain in escrow until resolved.
              </p>
              <div className="flex gap-2">
                <Link to="/dashboard/buyer">
                  <GrabButton variant="ghost">Cancel</GrabButton>
                </Link>
                <GrabButton type="submit" disabled={isPending}>
                  {isPending
                    ? <><Loader2 className="h-4 w-4 animate-spin" /> Filing…</>
                    : <><ShieldAlert className="h-4 w-4" /> File dispute</>}
                </GrabButton>
              </div>
            </div>
          </form>
        )}
      </section>
    </PublicLayout>
  );
}
