import { createFileRoute } from "@tanstack/react-router";
import { Star, MessageSquare, Loader2 } from "lucide-react";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { VENDOR_NAV_GROUPS, VENDOR_USER } from "@/components/dashboard/vendor-nav";
import { useVendorProducts } from "@/hooks/use-api";
import { useProductReviews } from "@/hooks/use-api";
import { GrabCard, GrabStatCard, GrabBadge } from "@/components/grab";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/vendor_/reviews")({
  head: () => ({ meta: [{ title: "Reviews — Vendor — GrabIT" }] }),
  component: VendorReviewsPage,
});

function VendorReviewsPage() {
  const { data: productsData, isLoading: loadingProducts } = useVendorProducts();
  const products = productsData?.results ?? [];
  const firstProductId = products[0]?.id;

  // Show reviews for the first product as a demo; in production you'd aggregate across all
  const { data: reviewsData, isLoading: loadingReviews } = useProductReviews(firstProductId ?? 0);
  const reviews = reviewsData?.results ?? [];

  const avgRating = reviews.length
    ? (reviews.reduce((s, r) => s + r.rating, 0) / reviews.length).toFixed(1)
    : "—";

  return (
    <DashboardShell
      title="Reviews"
      subtitle="See what buyers are saying about your products."
      role="Vendor"
      user={VENDOR_USER}
      groups={VENDOR_NAV_GROUPS}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <GrabStatCard code="AVG" label="Average rating" value={avgRating} tone="success" />
        <GrabStatCard code="CNT" label="Total reviews" value={String(reviews.length)} />
        <GrabStatCard code="VER" label="Verified purchases" value={String(reviews.filter((r) => r.is_verified_purchase).length)} />
      </div>

      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="REVIEWS · LATEST" title="Customer reviews" />
        </div>
        {(loadingProducts || loadingReviews) ? (
          <div className="flex items-center justify-center p-16 gap-2 text-text-muted"><Loader2 className="h-5 w-5 animate-spin" /> Loading reviews…</div>
        ) : reviews.length === 0 ? (
          <div className="p-12 text-center">
            <MessageSquare className="mx-auto mb-3 h-8 w-8 text-text-muted" />
            <p className="text-sm font-bold text-text-primary">No reviews yet.</p>
            <p className="mt-1 text-xs text-text-secondary">Reviews will appear here after buyers complete orders.</p>
          </div>
        ) : (
          <div className="divide-y divide-default">
            {reviews.map((r) => (
              <div key={r.id} className="p-5 space-y-2">
                <div className="flex items-center justify-between gap-3">
                  <p className="text-sm font-bold text-text-primary">{r.buyer_name}</p>
                  <div className="flex items-center gap-2">
                    {r.is_verified_purchase && <GrabBadge tone="success">Verified</GrabBadge>}
                    <span className="font-mono text-[10px] text-text-muted">{new Date(r.created_at).toLocaleDateString()}</span>
                  </div>
                </div>
                <div className="flex">
                  {Array.from({ length: 5 }).map((_, i) => (
                    <Star key={i} className={cn("h-4 w-4", i < r.rating ? "fill-[var(--color-warning)] text-[var(--color-warning)]" : "text-text-muted")} />
                  ))}
                </div>
                <p className="text-sm text-text-secondary">{r.text}</p>
              </div>
            ))}
          </div>
        )}
      </GrabCard>
    </DashboardShell>
  );
}
