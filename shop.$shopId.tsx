import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Heart, Share2, MapPin, Star, ShieldCheck, Clock, Users, MessageSquare,
  BadgeCheck, X, Copy, Check, ExternalLink, Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useShop, useShopProducts, useFollowShop, useCreateReview } from "@/hooks/use-api";
import { useOrders } from "@/hooks/use-api";
import { useAuth } from "@/context/AuthContext";
import { GrabButton, GrabBadge, GrabCard, GrabProductCard, GrabPriceTag } from "@/components/grab";
import { cn } from "@/lib/utils";
import type { Product } from "@/types/models";
import type { ApiProduct } from "@/lib/services";

export const Route = createFileRoute("/shop/$shopId")({
  head: () => ({
    meta: [
      { title: "Shop — GrabIT" },
      { name: "description", content: "Verified shop on GrabIT." },
    ],
  }),
  component: ShopPage,
  notFoundComponent: () => (
    <PublicLayout>
      <div className="container-page py-24 text-center">
        <h1 className="text-3xl font-bold text-text-primary">Shop not found</h1>
        <Link to="/vendors" className="mt-4 inline-block text-text-brand">Back to vendors</Link>
      </div>
    </PublicLayout>
  ),
});

function toProduct(p: ApiProduct): Product {
  return {
    id: String(p.id), name: p.name, price: p.price,
    image: p.primary_image ?? "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=400&q=70",
    category: p.category, city: p.city, rating: parseFloat(p.rating),
    reviews: p.reviews_count, stock: p.stock, vendor: p.vendor,
    vendorId: p.vendor_id, premium: p.is_premium,
    condition: p.condition === "new" ? "New" : p.condition === "like_new" ? "Like new" : "Used",
    description: p.description ?? "",
  };
}

function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button key={star} type="button"
          onMouseEnter={() => setHover(star)} onMouseLeave={() => setHover(0)}
          onClick={() => onChange(star)}
          className={cn("h-7 w-7 text-xl transition-colors", (hover || value) >= star ? "text-[var(--color-warning)]" : "text-text-muted")}>
          ★
        </button>
      ))}
    </div>
  );
}

function ShopPage() {
  const { shopId } = Route.useParams();
  const { user } = useAuth();
  const { data: shop, isLoading, isError } = useShop(shopId);
  const { data: productsData } = useShopProducts(shopId);
  const { data: ordersData } = useOrders();
  const { mutate: followShop } = useFollowShop();

  const [copied, setCopied] = useState(false);
  const [showReview, setShowReview] = useState(false);
  const [reviewRating, setReviewRating] = useState(5);
  const [reviewText, setReviewText] = useState("");

  const products = (productsData?.results ?? []).map(toProduct);
  const orders = ordersData?.results ?? [];

  // Check if the user has a completed order from this shop (for verified purchase)
  const hasOrder = orders.some((o) => o.shop_name === shop?.name && o.status === "completed");

  // Find a product id to attach the review to (first product of this shop)
  const firstProductId = productsData?.results?.[0]?.id;
  const { mutate: submitReview, isPending: isSubmitting } = useCreateReview(firstProductId ?? 0);

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="container-page flex items-center justify-center py-24 gap-2 text-text-muted">
          <Loader2 className="h-6 w-6 animate-spin" /> Loading shop…
        </div>
      </PublicLayout>
    );
  }

  if (isError || !shop) {
    return (
      <PublicLayout>
        <div className="container-page py-24 text-center">
          <h1 className="text-3xl font-bold text-text-primary">Shop not found</h1>
          <Link to="/vendors" className="mt-4 inline-block text-text-brand">Back to vendors</Link>
        </div>
      </PublicLayout>
    );
  }

  const handleCopy = () => {
    navigator.clipboard.writeText(window.location.href);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
    toast.success("Link copied");
  };

  const handleFollow = () => {
    followShop({ handle: shop.handle, following: shop.is_following });
    toast.success(shop.is_following ? `Unfollowed ${shop.name}` : `Following ${shop.name}`);
  };

  const handleReview = (e: React.FormEvent) => {
    e.preventDefault();
    if (!firstProductId) { toast.error("No products to review"); return; }
    submitReview(
      { rating: reviewRating, text: reviewText },
      { onSuccess: () => { setShowReview(false); setReviewText(""); setReviewRating(5); } }
    );
  };

  return (
    <PublicLayout>
      {/* Banner */}
      <div className="relative h-48 w-full overflow-hidden bg-subtle sm:h-64">
        {shop.banner
          ? <img src={shop.banner} alt="" className="h-full w-full object-cover" />
          : <div className="h-full w-full" style={{ background: shop.accent_color + "22" }} />}
        <div className="absolute inset-0 bg-gradient-to-t from-black/40 to-transparent" />
      </div>

      <section className="container-page">
        {/* Shop header */}
        <div className="relative -mt-10 flex flex-wrap items-end gap-4 pb-6">
          <div className="h-20 w-20 overflow-hidden rounded-md border-2 border-card bg-card shadow-md">
            {shop.logo
              ? <img src={shop.logo} alt="" className="h-full w-full object-cover" />
              : <span className="h-full w-full grid place-items-center font-mono font-extrabold text-2xl text-text-muted bg-subtle">{shop.name.charAt(0)}</span>}
          </div>
          <div className="flex-1 min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <h1 className="text-2xl font-extrabold text-text-primary">{shop.name}</h1>
              {shop.is_verified && <BadgeCheck className="h-5 w-5 text-[var(--color-info)]" />}
              <GrabBadge tone={shop.status === "active" ? "success" : "warning"}>{shop.status}</GrabBadge>
            </div>
            <p className="mt-0.5 text-sm text-text-secondary">{shop.tagline}</p>
            <div className="mt-2 flex flex-wrap items-center gap-3 text-xs text-text-muted">
              <span className="flex items-center gap-1"><MapPin className="h-3 w-3" />{shop.city}</span>
              <span className="flex items-center gap-1"><Star className="h-3 w-3 text-[var(--color-warning)]" />{shop.rating} ({shop.reviews_count} reviews)</span>
              <span className="flex items-center gap-1"><Users className="h-3 w-3" />{shop.followers_count} followers</span>
              {shop.response_time && <span className="flex items-center gap-1"><Clock className="h-3 w-3" />Responds in {shop.response_time}</span>}
            </div>
          </div>
          <div className="flex flex-wrap gap-2 mt-4 sm:mt-0">
            <GrabButton variant={shop.is_following ? "secondary" : "default"} onClick={handleFollow}>
              <Heart className={cn("h-4 w-4", shop.is_following && "fill-current text-[var(--color-error)]")} />
              {shop.is_following ? "Following" : "Follow"}
            </GrabButton>
            <GrabButton variant="secondary" onClick={handleCopy}>
              {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
              Share
            </GrabButton>
            {shop.whatsapp && (
              <a href={`https://wa.me/${shop.whatsapp.replace(/\D/g, "")}`} target="_blank" rel="noreferrer">
                <GrabButton variant="secondary"><ExternalLink className="h-4 w-4" /> WhatsApp</GrabButton>
              </a>
            )}
          </div>
        </div>

        {/* Description */}
        {shop.description && (
          <GrabCard className="mb-6">
            <p className="p-4 text-sm text-text-secondary">{shop.description}</p>
          </GrabCard>
        )}

        {/* Products */}
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-xl font-extrabold text-text-primary">Products ({products.length})</h2>
          {hasOrder && (
            <GrabButton variant="secondary" size="sm" onClick={() => setShowReview(true)}>
              <MessageSquare className="h-4 w-4" /> Leave a review
            </GrabButton>
          )}
        </div>

        {products.length === 0 ? (
          <GrabCard className="border-dashed mb-10">
            <div className="p-12 text-center">
              <p className="text-sm font-bold text-text-primary">No products yet.</p>
              <p className="mt-1 text-xs text-text-secondary">This shop hasn't listed any products yet.</p>
            </div>
          </GrabCard>
        ) : (
          <div className="mb-10 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {products.map((p) => <GrabProductCard key={p.id} product={p} />)}
          </div>
        )}

        {/* Policies */}
        {(shop.return_policy || shop.processing_time || shop.delivery_fee > 0) && (
          <GrabCard className="mb-10">
            <div className="border-b border-default px-4 py-3">
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">SHOP POLICIES</span>
            </div>
            <dl className="grid gap-px bg-default sm:grid-cols-3">
              {shop.delivery_fee > 0 && (
                <div className="bg-card p-4">
                  <dt className="text-xs text-text-muted">Delivery fee</dt>
                  <dd className="mt-1 font-bold text-text-primary"><GrabPriceTag amount={shop.delivery_fee} size="sm" /></dd>
                </div>
              )}
              {shop.processing_time && (
                <div className="bg-card p-4">
                  <dt className="text-xs text-text-muted">Processing time</dt>
                  <dd className="mt-1 font-bold text-text-primary">{shop.processing_time}</dd>
                </div>
              )}
              {shop.return_policy && (
                <div className="bg-card p-4">
                  <dt className="text-xs text-text-muted">Returns</dt>
                  <dd className="mt-1 text-sm text-text-secondary">{shop.return_policy}</dd>
                </div>
              )}
            </dl>
          </GrabCard>
        )}
      </section>

      {/* Review modal */}
      {showReview && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4" role="dialog" aria-modal="true">
          <button type="button" onClick={() => setShowReview(false)} className="absolute inset-0 bg-black/50" aria-label="Close" />
          <GrabCard className="relative z-10 w-full max-w-md">
            <div className="flex items-center justify-between border-b border-default px-5 py-4">
              <h2 className="font-bold text-text-primary">Leave a review</h2>
              <button onClick={() => setShowReview(false)} className="text-text-muted hover:text-text-primary"><X className="h-4 w-4" /></button>
            </div>
            <form onSubmit={handleReview} className="space-y-4 p-5">
              <div>
                <p className="mb-2 text-xs font-bold text-text-secondary">Your rating</p>
                <StarInput value={reviewRating} onChange={setReviewRating} />
              </div>
              <div>
                <p className="mb-2 text-xs font-bold text-text-secondary">Your review</p>
                <textarea value={reviewText} onChange={(e) => setReviewText(e.target.value)} required minLength={10} rows={4}
                  placeholder="Tell other buyers what you thought…"
                  className="w-full rounded-md border border-default bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted grab-focus resize-none" />
              </div>
              <GrabButton type="submit" block disabled={isSubmitting}>
                {isSubmitting ? <Loader2 className="h-4 w-4 animate-spin" /> : "Submit review"}
              </GrabButton>
            </form>
          </GrabCard>
        </div>
      )}
    </PublicLayout>
  );
}
