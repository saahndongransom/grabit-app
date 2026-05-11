import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { Trash2, Wallet, ShieldCheck, Minus, Plus, Loader2 } from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useCart } from "@/context/CartContext";
import { useAuth } from "@/context/AuthContext";
import { useCreateOrder, useInitiatePayment } from "@/hooks/use-api";
import {
  GrabButton, GrabCard, GrabCardHeader, GrabCardTitle, GrabCardEyebrow,
  GrabPriceTag, GrabMoMoButton, GrabPhoneInput, GrabField, GrabEscrowBadge, GrabEscrowTimeline,
} from "@/components/grab";

export const Route = createFileRoute("/cart")({
  head: () => ({
    meta: [
      { title: "Your cart — GrabIT" },
      { name: "description", content: "Review your items and check out securely." },
    ],
  }),
  component: CartPage,
});

function CartPage() {
  const { items, setQty, remove, subtotal, clear } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [provider, setProvider] = useState<"MTN" | "Orange">("MTN");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [city, setCity] = useState(user?.city ?? "");

  const { mutate: createOrder, isPending: isOrdering } = useCreateOrder();
  const { mutate: initiatePayment, isPending: isPaying } = useInitiatePayment();

  const delivery = items.length ? 1500 : 0;
  const total = subtotal + delivery;

  const handleCheckout = () => {
    if (!user) {
      toast.error("Please sign in to checkout");
      navigate({ to: "/login" });
      return;
    }
    if (!phone.trim()) { toast.error("Enter your MoMo number"); return; }
    if (!city.trim()) { toast.error("Enter your delivery city"); return; }
    if (!address.trim()) { toast.error("Enter your delivery address"); return; }

    // Group items by shop — for MVP take first shop's id from cart item vendor
    // In a full integration you'd resolve vendor_id → shop numeric id from the API
    // For now we use shop_id=1 as a placeholder and rely on the API to validate
    const shopId = 1; // TODO: resolve from cart item vendorId → shop numeric id

    createOrder(
      {
        shop_id: shopId,
        city,
        delivery_address: address,
        items: items.map((i) => ({ product_id: Number(i.id), quantity: i.qty })),
      },
      {
        onSuccess: (order) => {
          initiatePayment(
            {
              order_id: order.order_id,
              method: provider === "MTN" ? "mtn_momo" : "orange_money",
              phone_number: phone,
            },
            {
              onSuccess: () => {
                clear();
                toast.success("Payment initiated — confirm the MoMo prompt on your phone!");
                navigate({ to: "/dashboard/buyer/orders" });
              },
            },
          );
        },
      },
    );
  };

  return (
    <PublicLayout>
      <section className="container-page py-12">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">CART · CHECKOUT</span>
        <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl">Your cart</h1>

        {items.length === 0 ? (
          <GrabCard className="mt-10 border-dashed">
            <div className="p-16 text-center">
              <p className="text-xl font-bold text-text-primary">Your cart is empty</p>
              <p className="mt-2 text-sm text-text-secondary">Browse the marketplace and add a few products to get started.</p>
              <Link to="/browse" className="mt-4 inline-block"><GrabButton>Browse products</GrabButton></Link>
            </div>
          </GrabCard>
        ) : (
          <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
            <div className="space-y-3">
              {items.map((item) => (
                <GrabCard key={item.id}>
                  <div className="flex gap-4 p-4">
                    <img src={item.image || "https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=96&q=70"} alt=""
                      className="h-24 w-24 rounded-sm border border-default object-cover" />
                    <div className="flex-1">
                      <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">SKU-{item.id}</span>
                      <p className="text-base font-bold text-text-primary">{item.name}</p>
                      <p className="text-xs text-text-muted">{item.vendor} · {item.city}</p>
                      <div className="mt-3 inline-flex items-center rounded-md border border-default bg-surface">
                        <button onClick={() => setQty(item.id, item.qty - 1)} className="grid h-11 w-11 place-items-center text-text-secondary hover:text-text-primary" aria-label="Decrease"><Minus className="h-3 w-3" /></button>
                        <span className="grab-num w-8 text-center text-xs font-bold text-text-primary">{item.qty}</span>
                        <button onClick={() => setQty(item.id, item.qty + 1)} className="grid h-11 w-11 place-items-center text-text-secondary hover:text-text-primary" aria-label="Increase"><Plus className="h-3 w-3" /></button>
                      </div>
                    </div>
                    <div className="flex flex-col items-end justify-between">
                      <GrabPriceTag amount={item.price * item.qty} size="md" />
                      <button onClick={() => { remove(item.id); toast("Removed from cart"); }} className="text-text-muted hover:text-[var(--color-error)]" aria-label="Remove">
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>
                </GrabCard>
              ))}

              <GrabCard>
                <div className="border-b border-default px-5 py-3">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">DELIVERY DETAILS</span>
                </div>
                <div className="space-y-4 p-5">
                  <GrabField label="City" required>
                    <input value={city} onChange={(e) => setCity(e.target.value)} placeholder="e.g. Douala"
                      className="h-9 w-full rounded-md border border-default bg-surface px-3 text-sm text-text-primary placeholder:text-text-muted grab-focus" />
                  </GrabField>
                  <GrabField label="Delivery address" required>
                    <input value={address} onChange={(e) => setAddress(e.target.value)} placeholder="Street, neighbourhood…"
                      className="h-9 w-full rounded-md border border-default bg-surface px-3 text-sm text-text-primary placeholder:text-text-muted grab-focus" />
                  </GrabField>
                </div>
              </GrabCard>

              <GrabCard>
                <div className="border-b border-default px-5 py-3">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">ESCROW · TIMELINE PREVIEW</span>
                </div>
                <div className="px-5 py-6"><GrabEscrowTimeline current="paid" /></div>
              </GrabCard>
            </div>

            <aside className="lg:sticky lg:top-24 lg:self-start">
              <GrabCard rail tone="primary">
                <GrabCardHeader>
                  <div>
                    <GrabCardEyebrow>ORDER SUMMARY</GrabCardEyebrow>
                    <GrabCardTitle className="mt-1 normal-case tracking-normal text-lg">Checkout</GrabCardTitle>
                  </div>
                  <GrabEscrowBadge state="active" size="sm" />
                </GrabCardHeader>
                <div className="px-5 pt-5">
                  <dl className="space-y-2 text-sm">
                    <Row label="Subtotal" value={subtotal} />
                    <Row label="Delivery" value={delivery} />
                    <div className="my-3 grab-divider" />
                    <Row label="Total" value={total} large />
                  </dl>
                </div>

                <div className="px-5 pt-6">
                  <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">PAY WITH MOBILE MONEY</p>
                  <div className="mt-3 grid gap-2">
                    <GrabMoMoButton provider="MTN" selected={provider === "MTN"} onClick={() => setProvider("MTN")} />
                    <GrabMoMoButton provider="Orange" selected={provider === "Orange"} onClick={() => setProvider("Orange")} />
                  </div>
                  <div className="mt-4">
                    <GrabField label="Mobile Money number" required>
                      <GrabPhoneInput value={phone} onChange={(e) => setPhone(e.target.value)} />
                    </GrabField>
                  </div>
                </div>

                <div className="p-5">
                  <GrabButton onClick={handleCheckout} block size="lg" disabled={isOrdering || isPaying}>
                    {(isOrdering || isPaying) ? (
                      <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Processing…</span>
                    ) : (
                      <><Wallet /> Pay <span className="grab-num">{new Intl.NumberFormat("fr-FR").format(total)}</span> XAF</>
                    )}
                  </GrabButton>
                  <p className="mt-4 flex items-center gap-2 text-xs text-text-secondary">
                    <ShieldCheck className="h-4 w-4 text-text-brand" />
                    Your payment is held in escrow until you confirm delivery.
                  </p>
                </div>
              </GrabCard>
            </aside>
          </div>
        )}
      </section>
    </PublicLayout>
  );
}

function Row({ label, value, large = false }: { label: string; value: number; large?: boolean }) {
  return (
    <div className="flex items-center justify-between">
      <dt className={large ? "text-base font-bold text-text-primary" : "text-text-secondary"}>{label}</dt>
      <dd><GrabPriceTag amount={value} size={large ? "lg" : "sm"} /></dd>
    </div>
  );
}
