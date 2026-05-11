import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import {
  ShieldCheck, Star, ArrowLeft, Plus, Minus, Lock, Truck, RefreshCw, MessageCircle, Loader2,
} from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useProduct, useProducts, useProductReviews } from "@/hooks/use-api";
import { useCart } from "@/context/CartContext";
import {
  Accordion, AccordionContent, AccordionItem, AccordionTrigger,
} from "@/components/ui/accordion";
import { cn } from "@/lib/utils";
import {
  GrabButton, GrabProductCard, GrabPriceTag, GrabBadge, GrabCard, GrabCardEyebrow,
  GrabEscrowTimeline, GrabCityChip, GrabTrustMeter,
} from "@/components/grab";
import type { Product } from "@/types/models";
import type { ApiProduct } from "@/lib/services";

export const Route = createFileRoute("/product/$productId")({
  head: () => ({
    meta: [
      { title: "Product — GrabIT" },
      { name: "description", content: "Escrow-secured product on GrabIT." },
    ],
  }),
  component: ProductPage,
  notFoundComponent: () => (
    <PublicLayout>
      <div className="container-page py-24 text-center">
        <h1 className="text-3xl font-bold text-text-primary">Product not found</h1>
        <Link to="/browse" className="mt-4 inline-block text-text-brand">Back to browse</Link>
      </div>
    </PublicLayout>
  ),
});

// Adapter: ApiProduct → frontend Product shape
function toProduct(p: ApiProduct): Product {
  return {
    id: String(p.id),
    name: p.name,
    price: p.price,
    image: p.primary_image ?? "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=600&q=70",
    category: p.category,
    city: p.city,
    rating: parseFloat(p.rating),
    reviews: p.reviews_count,
    stock: p.stock,
    vendor: p.vendor,
    vendorId: p.vendor_id,
    premium: p.is_premium,
    condition: p.condition === "new" ? "New" : p.condition === "like_new" ? "Like new" : "Used",
    description: p.description ?? "",
  };
}

function ProductPage() {
  const { productId } = Route.useParams();
  const navigate = useNavigate();
  const [qty, setQty] = useState(1);
  const [activeImg, setActiveImg] = useState(0);
  const { add } = useCart();

  const { data: apiProduct, isLoading, isError } = useProduct(Number(productId));
  const { data: reviewsData } = useProductReviews(Number(productId));
  const { data: allProductsData } = useProducts();

  if (isLoading) {
    return (
      <PublicLayout>
        <div className="container-page flex items-center justify-center py-24 gap-2 text-text-muted">
          <Loader2 className="h-6 w-6 animate-spin" /> Loading product…
        </div>
      </PublicLayout>
    );
  }

  if (isError || !apiProduct) {
    return (
      <PublicLayout>
        <div className="container-page py-24 text-center">
          <h1 className="text-3xl font-bold text-text-primary">Product not found</h1>
          <Link to="/browse" className="mt-4 inline-block text-text-brand">Back to browse</Link>
        </div>
      </PublicLayout>
    );
  }

  const product = toProduct(apiProduct);
  const reviews = reviewsData?.results ?? [];

  // Related products — same category, different id
  const related = (allProductsData?.results ?? [])
    .filter((p) => p.category === apiProduct.category && p.id !== apiProduct.id)
    .slice(0, 4)
    .map(toProduct);

  // Gallery: use all images from the API, fall back to the primary image repeated with params
  const apiImages = apiProduct.images ?? [];
  const base = product.image.split("?")[0];
  const gallery = apiImages.length > 0
    ? apiImages.map((img) => img.image)
    : [
        product.image,
        `${base}?auto=format&fit=crop&w=900&q=70&sat=-30`,
        `${base}?auto=format&fit=crop&w=900&q=70&blur=20`,
        `${base}?auto=format&fit=crop&w=900&q=70&monochrome=1E8A1E`,
      ];

  const handleAdd = () => {
    add(product, qty);
    toast.success(`Added ${qty} × ${product.name} to cart`);
  };

  return (
    <PublicLayout>
      <section className="container-page py-10">
        {/* Breadcrumbs */}
        <nav aria-label="Breadcrumb"
          className="flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
          <Link to="/" className="hover:text-text-brand">Home</Link>
          <span>/</span>
          <Link to="/browse" className="hover:text-text-brand">{product.category}</Link>
          <span>/</span>
          <span className="truncate text-text-secondary">{product.name}</span>
        </nav>
        <Link to="/browse" className="mt-3 inline-flex items-center gap-1 text-sm font-medium text-text-secondary hover:text-text-primary">
          <ArrowLeft className="h-4 w-4" /> Back to browse
        </Link>

        <div className="mt-6 grid gap-10 lg:grid-cols-[1.1fr_1fr]">
          {/* Gallery */}
          <div>
            <GrabCard className="overflow-hidden">
              <div className="border-b border-default bg-subtle px-4 py-2 flex items-center justify-between">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                  SKU · {product.id.toUpperCase()}
                </span>
                <GrabCityChip city={product.city} />
              </div>
              <img src={gallery[activeImg]} alt={product.name}
                className="aspect-square w-full object-cover transition-opacity" key={activeImg} />
            </GrabCard>
            <div className="mt-3 grid grid-cols-4 gap-2">
              {gallery.map((src, i) => (
                <button key={i} type="button" onClick={() => setActiveImg(i)} aria-label={`View image ${i + 1}`}
                  className={cn("relative aspect-square overflow-hidden rounded-sm border bg-subtle transition-all grab-focus",
                    activeImg === i ? "border-primary ring-2 ring-primary/30" : "border-default hover:border-primary/60")}>
                  <img src={src} alt="" className="h-full w-full object-cover" />
                </button>
              ))}
            </div>

            <Accordion type="multiple" defaultValue={["desc"]} className="mt-8">
              <AccordionItem value="desc" className="border-default">
                <AccordionTrigger className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-text-secondary hover:no-underline">Description</AccordionTrigger>
                <AccordionContent className="text-sm leading-relaxed text-text-secondary">{product.description}</AccordionContent>
              </AccordionItem>
              <AccordionItem value="specs" className="border-default">
                <AccordionTrigger className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-text-secondary hover:no-underline">Specifications</AccordionTrigger>
                <AccordionContent>
                  <dl className="grid grid-cols-2 gap-x-6 gap-y-2 text-sm">
                    <dt className="text-text-muted">Category</dt><dd className="text-text-primary">{product.category}</dd>
                    <dt className="text-text-muted">Condition</dt><dd className="text-text-primary">{product.condition}</dd>
                    <dt className="text-text-muted">Stock</dt><dd className="text-text-primary">{product.stock} available</dd>
                    <dt className="text-text-muted">Origin</dt><dd className="text-text-primary">{product.city}, Cameroon</dd>
                    <dt className="text-text-muted">SKU</dt><dd className="grab-num text-text-primary">{product.id.toUpperCase()}</dd>
                  </dl>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="ship" className="border-default">
                <AccordionTrigger className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-text-secondary hover:no-underline">Shipping & returns</AccordionTrigger>
                <AccordionContent className="space-y-2 text-sm text-text-secondary">
                  <p>Same-day delivery in Douala, Yaoundé, Bamenda & Buea (orders before 14:00).</p>
                  <p>Other cities: 2–4 business days via partner agents.</p>
                  <p>30-day returns on unused items in original packaging.</p>
                </AccordionContent>
              </AccordionItem>
              <AccordionItem value="rev" className="border-default">
                <AccordionTrigger className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-text-secondary hover:no-underline">
                  Reviews ({reviews.length})
                </AccordionTrigger>
                <AccordionContent>
                  {reviews.length === 0 ? (
                    <p className="text-sm text-text-muted">No reviews yet.</p>
                  ) : (
                    <div className="space-y-4">
                      <div className="flex items-center gap-3">
                        <span className="grab-num text-3xl font-extrabold text-text-primary">{product.rating}</span>
                        <div>
                          <div className="flex">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} className={cn("h-4 w-4", i < Math.round(product.rating) ? "fill-[var(--color-warning)] text-[var(--color-warning)]" : "text-text-muted")} />
                            ))}
                          </div>
                          <p className="text-xs text-text-secondary">Based on {reviews.length} reviews</p>
                        </div>
                      </div>
                      {reviews.map((r) => (
                        <div key={r.id} className="border-t border-default pt-3">
                          <div className="flex items-center justify-between">
                            <p className="text-xs font-bold text-text-primary">{r.buyer_name}</p>
                            <p className="font-mono text-[10px] text-text-muted">{new Date(r.created_at).toLocaleDateString()}</p>
                          </div>
                          <div className="my-1 flex">
                            {Array.from({ length: 5 }).map((_, i) => (
                              <Star key={i} className={cn("h-3 w-3", i < r.rating ? "fill-[var(--color-warning)] text-[var(--color-warning)]" : "text-text-muted")} />
                            ))}
                          </div>
                          <p className="text-sm text-text-secondary">{r.text}</p>
                        </div>
                      ))}
                    </div>
                  )}
                </AccordionContent>
              </AccordionItem>
            </Accordion>
          </div>

          {/* Buy box */}
          <div className="lg:sticky lg:top-24 lg:self-start">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-brand">{product.category}</p>
            <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl">{product.name}</h1>
            <div className="mt-4 flex flex-wrap items-center gap-3 text-sm text-text-secondary">
              <span className="inline-flex items-center gap-1 font-medium text-text-primary">
                <Star className="h-4 w-4 fill-[var(--color-warning)] text-[var(--color-warning)]" />
                <span className="grab-num font-bold">{product.rating}</span>
                <span className="text-text-muted">({reviews.length} reviews)</span>
              </span>
              <span className="text-text-muted">·</span>
              <GrabBadge tone="neutral">{product.condition}</GrabBadge>
              <GrabBadge tone={product.stock > 5 ? "success" : "warning"}>{product.stock} in stock</GrabBadge>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <GrabPriceTag amount={product.price} size="xl" />
              {product.premium && <GrabBadge tone="primary"><ShieldCheck /> Verified vendor</GrabBadge>}
            </div>

            <div className="mt-7 flex items-center gap-3">
              <div className="inline-flex items-center rounded-md border border-default bg-surface">
                <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="grid h-11 w-11 place-items-center text-text-secondary hover:text-text-primary" aria-label="Decrease"><Minus className="h-3.5 w-3.5" /></button>
                <span className="grab-num w-10 text-center text-sm font-bold text-text-primary">{qty}</span>
                <button onClick={() => setQty((q) => Math.min(product.stock, q + 1))} className="grid h-11 w-11 place-items-center text-text-secondary hover:text-text-primary" aria-label="Increase"><Plus className="h-3.5 w-3.5" /></button>
              </div>
            </div>

            <div className="mt-6 flex flex-col gap-3 sm:flex-row">
              <GrabButton size="lg" className="w-full sm:w-auto" onClick={handleAdd}>Add to cart</GrabButton>
              <Link to="/cart" className="w-full sm:w-auto">
                <GrabButton size="lg" variant="secondary" block>Buy now</GrabButton>
              </Link>
            </div>

            <GrabCard className="mt-6">
              <ul className="divide-y divide-default text-sm">
                <li className="flex items-start gap-3 px-4 py-3">
                  <Truck className="mt-0.5 h-4 w-4 shrink-0 text-text-brand" />
                  <div>
                    <p className="font-semibold text-text-primary">Delivery to {product.city}</p>
                    <p className="text-xs text-text-muted">Same-day if ordered before 14:00 · 1,500 XAF flat fee</p>
                  </div>
                </li>
                <li className="flex items-start gap-3 px-4 py-3">
                  <RefreshCw className="mt-0.5 h-4 w-4 shrink-0 text-text-brand" />
                  <div>
                    <p className="font-semibold text-text-primary">30-day returns</p>
                    <p className="text-xs text-text-muted">Free returns on unused items in original packaging</p>
                  </div>
                </li>
                <li className="flex items-start gap-3 px-4 py-3">
                  <MessageCircle className="mt-0.5 h-4 w-4 shrink-0 text-text-brand" />
                  <div>
                    <p className="font-semibold text-text-primary">Vendor responds in ~2h</p>
                    <p className="text-xs text-text-muted">Avg. response time during business hours</p>
                  </div>
                </li>
              </ul>
            </GrabCard>

            <GrabCard className="mt-8" rail tone="primary">
              <div className="border-b border-default bg-subtle px-4 py-2 flex items-center justify-between">
                <GrabCardEyebrow>ESCROW · LIFECYCLE</GrabCardEyebrow>
                <GrabBadge tone="primary"><Lock /> Protected</GrabBadge>
              </div>
              <div className="p-5">
                <GrabEscrowTimeline current="paid" />
                <p className="mt-4 text-xs text-text-secondary">Money is held by GrabIT until you confirm delivery. MTN & Orange MoMo accepted.</p>
              </div>
            </GrabCard>

            <GrabCard className="mt-4">
              <div className="flex items-center gap-3 p-4">
                <span className="grid h-12 w-12 place-items-center rounded-sm bg-primary font-mono text-base font-extrabold text-primary-foreground">
                  {product.vendor.charAt(0)}
                </span>
                <div className="flex-1">
                  <p className="text-sm font-bold text-text-primary">{product.vendor}</p>
                  <div className="mt-1 flex items-center gap-2">
                    <GrabCityChip city={product.city} />
                    <GrabTrustMeter score={product.rating} />
                  </div>
                </div>
                <GrabButton variant="secondary" size="sm"
                  onClick={() => navigate({ to: "/shop/$shopId", params: { shopId: product.vendorId } })}>
                  Visit shop
                </GrabButton>
              </div>
            </GrabCard>
          </div>
        </div>

        {related.length > 0 && (
          <div className="mt-20">
            <h2 className="text-2xl font-extrabold tracking-tight text-text-primary">You may also like</h2>
            <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-5 lg:grid-cols-4">
              {related.map((p) => <GrabProductCard key={p.id} product={p} />)}
            </div>
          </div>
        )}
      </section>
    </PublicLayout>
  );
}
