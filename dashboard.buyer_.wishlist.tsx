import { createFileRoute, Link } from "@tanstack/react-router";
import { Trash2, BellRing, ShoppingBag, Loader2 } from "lucide-react";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { BUYER_NAV_GROUPS, BUYER_USER } from "@/components/dashboard/buyer-nav";
import { useWishlist, useToggleWishlist } from "@/hooks/use-api";
import { GrabCard, GrabPriceTag, GrabBadge, GrabButton, GrabStatCard } from "@/components/grab";
import { useCart } from "@/context/CartContext";
import { toast } from "sonner";

export const Route = createFileRoute("/dashboard/buyer_/wishlist")({
  head: () => ({ meta: [{ title: "Wishlist — GrabIT" }] }),
  component: BuyerWishlist,
});

function BuyerWishlist() {
  const { data, isLoading } = useWishlist();
  const { mutate: toggle } = useToggleWishlist();
  const { add } = useCart();
  const items = data?.results ?? [];

  return (
    <DashboardShell
      title="Your wishlist"
      subtitle="Keep an eye on items you love. We'll alert you on price drops."
      role="Buyer"
      user={BUYER_USER}
      groups={BUYER_NAV_GROUPS}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <GrabStatCard code="ITM" label="Saved items" value={String(items.length)} />
        <GrabStatCard code="DRP" label="Active price drops" value="—" tone="success" />
        <GrabStatCard code="SAV" label="Potential savings" value="—" />
      </div>

      <GrabCard>
        <div className="flex items-center justify-between border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="WISHLIST · ALL" title="Saved products" />
          <GrabButton variant="secondary"><BellRing /> Manage alerts</GrabButton>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center p-16 gap-2 text-text-muted"><Loader2 className="h-5 w-5 animate-spin" /> Loading…</div>
        ) : items.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-bold text-text-primary">Your wishlist is empty.</p>
            <Link to="/browse" className="mt-3 inline-block"><GrabButton size="sm">Browse products</GrabButton></Link>
          </div>
        ) : (
          <div className="grid gap-px bg-default sm:grid-cols-2 lg:grid-cols-3">
            {items.map((w) => {
              const p = w.product;
              return (
                <div key={w.id} className="bg-card p-4">
                  <Link to="/product/$productId" params={{ productId: String(p.id) }}>
                    <div className="aspect-square overflow-hidden rounded-sm border border-default bg-subtle">
                      {p.primary_image
                        ? <img src={p.primary_image} alt="" className="h-full w-full object-cover" />
                        : <div className="h-full w-full flex items-center justify-center text-text-muted text-xs">No image</div>}
                    </div>
                  </Link>
                  <div className="mt-3 flex items-start justify-between gap-2">
                    <p className="text-sm font-bold text-text-primary line-clamp-2">{p.name}</p>
                  </div>
                  <GrabPriceTag amount={p.price} size="sm" className="mt-1" />
                  <p className="mt-1 text-xs text-text-muted">{p.vendor} · {p.city}</p>
                  <div className="mt-3 flex gap-2">
                    <GrabButton size="sm" className="flex-1" onClick={() => {
                      add({ id: String(p.id), name: p.name, price: p.price, image: p.primary_image ?? "", vendor: p.vendor, city: p.city, stock: p.stock, rating: parseFloat(p.rating), reviews: p.reviews_count, category: p.category, vendorId: p.vendor_id, premium: p.is_premium, condition: "New", description: "" }, 1);
                      toast.success(`Added ${p.name} to cart`);
                    }}>
                      <ShoppingBag className="h-3.5 w-3.5" /> Add to cart
                    </GrabButton>
                    <button onClick={() => toggle({ action: "remove", id: w.id })}
                      className="grid h-8 w-8 place-items-center rounded-md border border-default text-text-secondary hover:text-[var(--color-error)]"
                      aria-label="Remove">
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </GrabCard>
    </DashboardShell>
  );
}
