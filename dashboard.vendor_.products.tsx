import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Plus, Search, Trash2, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { VENDOR_NAV_GROUPS, VENDOR_USER } from "@/components/dashboard/vendor-nav";
import { useVendorProducts, useUpdateVendorProduct, useDeleteVendorProduct } from "@/hooks/use-api";
import {
  GrabButton, GrabCard, GrabPriceTag, GrabBadge, GrabSegmented, GrabStatCard,
} from "@/components/grab";

export const Route = createFileRoute("/dashboard/vendor_/products")({
  head: () => ({ meta: [{ title: "Products — Vendor — GrabIT" }] }),
  component: VendorProductsPage,
});

const STATUS_TONE = {
  live: "success", draft: "neutral", out_of_stock: "warning", pending_review: "warning",
} as const;
const STATUS_LABEL: Record<string, string> = {
  live: "Live", draft: "Draft", out_of_stock: "Out of stock", pending_review: "Pending review",
};

const TABS = [
  { value: "all", label: "All" }, { value: "live", label: "Live" },
  { value: "draft", label: "Drafts" }, { value: "issue", label: "Needs attention" },
] as const;

function VendorProductsPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]["value"]>("all");
  const [q, setQ] = useState("");
  const { data, isLoading, isError } = useVendorProducts();
  const { mutate: deleteProduct, isPending: isDeleting } = useDeleteVendorProduct();
  const { mutate: updateProduct } = useUpdateVendorProduct();

  const products = data?.results ?? [];

  const filtered = products.filter((p) => {
    if (q && !p.name.toLowerCase().includes(q.toLowerCase())) return false;
    if (tab === "live") return p.status === "live";
    if (tab === "draft") return p.status === "draft";
    if (tab === "issue") return p.status === "out_of_stock" || p.status === "pending_review";
    return true;
  });

  const totalLive = products.filter((p) => p.status === "live").length;
  const totalOos  = products.filter((p) => p.status === "out_of_stock").length;
  const totalSales = products.reduce((s, p) => s + (p.sales ?? 0), 0);

  return (
    <DashboardShell
      title="Products"
      subtitle="Manage your catalog, stock, and pricing."
      role="Vendor"
      user={VENDOR_USER}
      groups={VENDOR_NAV_GROUPS}
      actions={
        <Link to="/dashboard/vendor/products/new">
          <GrabButton>
            <Plus /> Add product
          </GrabButton>
        </Link>
      }
    >
      <div className="grid gap-4 sm:grid-cols-4">
        <GrabStatCard code="ALL" label="All products" value={String(products.length)} />
        <GrabStatCard code="LIVE" label="Live" value={String(totalLive)} tone="success" />
        <GrabStatCard code="OOS" label="Out of stock" value={String(totalOos)} tone="warning" />
        <GrabStatCard code="SALES" label="Units sold" value={String(totalSales)} tone="primary" />
      </div>

      <GrabCard>
        <div className="flex flex-wrap items-center gap-3 p-4">
          <div className="relative flex-1 min-w-[220px]">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
            <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search products…"
              className="h-9 w-full rounded-md border border-default bg-surface pl-9 pr-3 text-sm text-text-primary placeholder:text-text-muted grab-focus" />
          </div>
          <GrabSegmented value={tab} onChange={(v) => setTab(v as typeof tab)} options={TABS.map((t) => ({ value: t.value, label: t.label }))} />
        </div>
      </GrabCard>

      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="CATALOG · RESULTS" title={`${filtered.length} products`} />
        </div>
        {isLoading ? (
          <div className="flex items-center justify-center p-16 gap-2 text-text-muted"><Loader2 className="h-5 w-5 animate-spin" /> Loading products…</div>
        ) : isError ? (
          <div className="p-12 text-center"><p className="text-sm text-text-muted">Could not load products. Sign in as a vendor.</p></div>
        ) : (
          <div className="divide-y divide-default">
            {filtered.map((p) => (
              <div key={p.id} className="flex flex-wrap items-center gap-4 p-4">
                <div className="h-12 w-12 rounded-sm border border-default bg-subtle overflow-hidden">
                  {p.primary_image ? <img src={p.primary_image} alt="" className="h-full w-full object-cover" /> : null}
                </div>
                <div className="min-w-0 flex-1">
                  <p className="text-sm font-bold text-text-primary">{p.name}</p>
                  <p className="text-xs text-text-muted">{p.category} · {p.stock} in stock</p>
                </div>
                <GrabPriceTag amount={p.price} size="sm" />
                <GrabBadge tone={(STATUS_TONE[p.status as keyof typeof STATUS_TONE]) ?? "neutral"}>
                  {STATUS_LABEL[p.status] ?? p.status}
                </GrabBadge>
                <div className="flex gap-2">
                  <GrabButton variant="secondary" size="sm"
                    onClick={() => updateProduct({ id: p.id, data: { status: p.status === "live" ? "draft" : "live" } })}>
                    {p.status === "live" ? "Unpublish" : "Publish"}
                  </GrabButton>
                  <GrabButton variant="destructive" size="sm" disabled={isDeleting}
                    onClick={() => { if (confirm(`Delete "${p.name}"?`)) deleteProduct(p.id); }}>
                    <Trash2 className="h-3.5 w-3.5" />
                  </GrabButton>
                </div>
              </div>
            ))}
            {filtered.length === 0 && (
              <div className="p-12 text-center">
                <p className="text-sm font-bold text-text-primary">No products found.</p>
                <p className="mt-1 text-xs text-text-secondary">Add your first product to get started.</p>
              </div>
            )}
          </div>
        )}
      </GrabCard>
    </DashboardShell>
  );
}
