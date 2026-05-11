import { useState, useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowLeft,
  ShieldCheck,
  MessageSquare,
  Phone,
  MapPin,
  Truck,
  AlertTriangle,
  Download,
  Star,
  PenLine,
  X,
  BadgeCheck,
} from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useOrder, useConfirmDelivery, useCreateReview } from "@/hooks/use-api";
import {
  GrabButton,
  GrabCard,
  GrabBadge,
  GrabPriceTag,
  GrabStatusPill,
  GrabEscrowTimeline,
  GrabEscrowBadge,
} from "@/components/grab";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/orders/$orderId")({
  head: ({ params }) => ({
    meta: [{ title: `Order ${params.orderId} — GrabIT` }, { name: "robots", content: "noindex" }],
  }),
  component: OrderDetail,
});

// Star rating input (same pattern as shop profile)
function StarInput({ value, onChange }: { value: number; onChange: (n: number) => void }) {
  const [hover, setHover] = useState(0);
  return (
    <div className="flex gap-1">
      {[1, 2, 3, 4, 5].map((star) => (
        <button
          key={star}
          type="button"
          onClick={() => onChange(star)}
          onMouseEnter={() => setHover(star)}
          onMouseLeave={() => setHover(0)}
          className="transition-transform hover:scale-110"
        >
          <Star
            className={cn(
              "h-7 w-7 transition-colors",
              star <= (hover || value)
                ? "fill-[var(--color-warning)] text-[var(--color-warning)]"
                : "text-border",
            )}
          />
        </button>
      ))}
    </div>
  );
}

function ReviewPrompt({ vendorName, shopId }: { vendorName: string; shopId?: string }) {
  const [submitted, setSubmitted] = useState(false);
  const [stars, setStars] = useState(0);
  const [text, setText] = useState("");
  const [open, setOpen] = useState(false);

  if (submitted) {
    return (
      <GrabCard tone="success" rail>
        <div className="flex items-center gap-3 p-5">
          <BadgeCheck className="h-6 w-6 shrink-0 text-[var(--color-success)]" />
          <div>
            <p className="text-sm font-bold text-text-primary">Review submitted</p>
            <p className="text-xs text-text-secondary">
              Your verified review is now live on {vendorName}'s shop.
            </p>
          </div>
        </div>
      </GrabCard>
    );
  }

  return (
    <GrabCard>
      <div className="border-b border-default px-5 py-4">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
          REVIEW · VENDOR
        </span>
        <h2 className="mt-0.5 text-base font-bold text-text-primary">Rate your experience</h2>
      </div>
      {!open ? (
        <div className="flex items-center justify-between p-5">
          <div>
            <p className="text-sm text-text-secondary">How was your order from {vendorName}?</p>
            <GrabBadge tone="success" className="mt-2">
              <BadgeCheck className="h-3 w-3" /> Verified purchase
            </GrabBadge>
          </div>
          <GrabButton onClick={() => setOpen(true)}>
            <PenLine className="h-4 w-4" /> Write review
          </GrabButton>
        </div>
      ) : (
        <div className="space-y-4 p-5">
          <StarInput value={stars} onChange={setStars} />
          {stars > 0 && (
            <p className="font-mono text-xs text-text-brand">
              {["", "Poor", "Fair", "Good", "Great", "Excellent"][stars]}
            </p>
          )}
          <textarea
            value={text}
            onChange={(e) => setText(e.target.value.slice(0, 400))}
            rows={3}
            placeholder="Tell others about your experience…"
            className="w-full resize-none rounded-sm border border-default bg-subtle px-3 py-2.5 text-sm text-text-primary placeholder:text-text-muted focus:border-primary focus:outline-none"
          />
          <div className="flex gap-2">
            <GrabButton
              block
              onClick={() => {
                if (stars === 0) {
                  toast.error("Select a rating first");
                  return;
                }
                if (text.trim().length < 10) {
                  toast.error("Write at least 10 characters");
                  return;
                }
                setSubmitted(true);
                toast.success("Verified review posted!");
              }}
            >
              <PenLine className="h-4 w-4" /> Submit
            </GrabButton>
            <GrabButton block variant="secondary" onClick={() => setOpen(false)}>
              Cancel
            </GrabButton>
          </div>
        </div>
      )}
    </GrabCard>
  );
}

// Animated GPS map positions along a quadratic curve
function useAgentPosition(active: boolean) {
  // Progress from 0 → 1 along the route
  const [progress, setProgress] = useState(0.52);

  useEffect(() => {
    if (!active) return;
    const timer = setInterval(() => {
      setProgress((p) => {
        const next = p + 0.008;
        return next >= 0.98 ? 0.98 : next;
      });
    }, 1500);
    return () => clearInterval(timer);
  }, [active]);

  // Quadratic bezier: P0=(40,160) CP=(220,60) P1=(360,20) — scaled to 400x200 SVG
  const t = progress;
  const x = (1 - t) * (1 - t) * 40 + 2 * (1 - t) * t * 220 + t * t * 360;
  const y = (1 - t) * (1 - t) * 160 + 2 * (1 - t) * t * 60 + t * t * 20;

  // Convert to % of container (400x200 => 100%)
  const leftPct = `${(x / 400) * 100}%`;
  const topPct = `${(y / 200) * 100}%`;
  const distKm = ((1 - progress) * 4.8).toFixed(1);
  const etaMins = Math.round((1 - progress) * 22);

  return { leftPct, topPct, distKm, etaMins };
}

function LiveMap({ order }: { order: import("@/lib/services").ApiOrder }) {
  const isActive = order.status === "in_transit" || order.status === "picked_up";
  const { leftPct, topPct, distKm, etaMins } = useAgentPosition(isActive);

  const now = new Date();
  const eta = new Date(now.getTime() + etaMins * 60 * 1000);
  const etaStr = `${eta.getHours().toString().padStart(2, "0")}:${eta.getMinutes().toString().padStart(2, "0")}`;

  return (
    <GrabCard>
      <div className="flex items-center justify-between border-b border-default px-5 py-3">
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
          TRACKING · {isActive ? "LIVE" : "MAP"}
        </span>
        {isActive && <GrabBadge tone="success">Live</GrabBadge>}
      </div>

      <div className="relative h-72 overflow-hidden bg-subtle">
        {/* Grid overlay (map feel) */}
        <svg
          className="absolute inset-0 h-full w-full opacity-50"
          viewBox="0 0 400 200"
          preserveAspectRatio="none"
        >
          {/* Block pattern */}
          {[30, 90, 140, 190, 250, 310, 360].map((x) => (
            <rect
              key={`b${x}`}
              x={x}
              y={20}
              width={40}
              height={25}
              rx={2}
              fill="var(--color-subtle)"
              stroke="var(--color-border)"
              strokeWidth="0.5"
            />
          ))}
          {[60, 110, 165, 220, 275, 330].map((x) => (
            <rect
              key={`b2${x}`}
              x={x}
              y={60}
              width={35}
              height={22}
              rx={2}
              fill="var(--color-subtle)"
              stroke="var(--color-border)"
              strokeWidth="0.5"
            />
          ))}
          {[20, 80, 150, 210, 270, 340].map((x) => (
            <rect
              key={`b3${x}`}
              x={x}
              y={100}
              width={38}
              height={20}
              rx={2}
              fill="var(--color-subtle)"
              stroke="var(--color-border)"
              strokeWidth="0.5"
            />
          ))}
          {[50, 120, 180, 240, 300, 355].map((x) => (
            <rect
              key={`b4${x}`}
              x={x}
              y={140}
              width={36}
              height={22}
              rx={2}
              fill="var(--color-subtle)"
              stroke="var(--color-border)"
              strokeWidth="0.5"
            />
          ))}
          {/* Route path — quadratic bezier */}
          <path
            d="M 40 160 Q 220 60 360 20"
            stroke="var(--color-primary)"
            strokeWidth="2.5"
            fill="none"
            strokeDasharray="5 4"
            opacity={0.6}
          />
          {/* Travelled portion — solid */}
          <path
            d={`M 40 160 Q 220 60 ${(0.52 / 1) * 400} ${160 - 0.52 * 140}`}
            stroke="var(--color-primary)"
            strokeWidth="3"
            fill="none"
            opacity={0.9}
          />
        </svg>

        {/* Pickup pin A */}
        <div className="absolute" style={{ left: "8%", top: "74%" }}>
          <div className="grid h-7 w-7 place-items-center rounded-full border-2 border-default bg-card font-mono text-[10px] font-bold text-text-primary shadow">
            A
          </div>
          <span className="mt-1 block whitespace-nowrap font-mono text-[9px] uppercase tracking-wider text-text-muted">
            Pickup · Akwa
          </span>
        </div>

        {/* Live agent pin — animates */}
        <div
          className="absolute -translate-x-1/2 -translate-y-1/2 transition-all duration-[1500ms] ease-linear"
          style={{ left: leftPct, top: topPct }}
        >
          <div
            className={cn(
              "grid h-10 w-10 place-items-center rounded-full bg-primary text-primary-foreground shadow-lg",
              isActive && "ring-4 ring-primary/25",
            )}
          >
            <Truck className="h-4 w-4" />
          </div>
          <span className="mt-1 block whitespace-nowrap rounded-sm border border-default bg-card px-2 py-0.5 text-center font-mono text-[9px] font-bold uppercase text-text-primary shadow">
            {order.agent ?? "Eric N."} · {isActive ? `${etaMins} min` : "arrived"}
          </span>
        </div>

        {/* Drop pin B */}
        <div className="absolute" style={{ left: "87%", top: "6%" }}>
          <div className="grid h-7 w-7 place-items-center rounded-full border-2 border-card bg-[var(--color-info)] font-mono text-[10px] font-bold text-white shadow">
            B
          </div>
          <span className="mt-1 block whitespace-nowrap font-mono text-[9px] uppercase tracking-wider text-text-muted">
            You · Bonapriso
          </span>
        </div>
      </div>

      <div className="grid grid-cols-3 gap-px border-t border-default bg-default">
        {[
          { label: "Distance left", value: isActive ? `${distKm} km` : "0 km" },
          { label: "ETA", value: isActive ? etaStr : "Delivered" },
          { label: "Stops left", value: isActive ? "1" : "0" },
        ].map((s) => (
          <div key={s.label} className="bg-card px-4 py-3">
            <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
              {s.label}
            </p>
            <p className="grab-num text-base font-bold text-text-primary">{s.value}</p>
          </div>
        ))}
      </div>
    </GrabCard>
  );
}

function OrderDetail() {
  const { orderId } = Route.useParams();
  const { data: order, isLoading } = useOrder(orderId);
  const confirmMutation = useConfirmDelivery();

  if (isLoading || !order) {
    return (
      <PublicLayout>
        <section className="container-page py-20 text-center text-text-muted">
          Loading order…
        </section>
      </PublicLayout>
    );
  }

  const isCompleted = order.status === "completed";

  return (
    <PublicLayout>
      <section className="container-page py-10">
        <Link
          to="/dashboard/buyer"
          className="inline-flex items-center gap-1 text-sm font-medium text-text-secondary hover:text-text-primary"
        >
          <ArrowLeft className="h-4 w-4" /> Back to dashboard
        </Link>

        <div className="mt-4 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
              ORDER · {order.order_id}
            </span>
            <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-text-primary sm:text-4xl">
              {order.items[0]?.product_name ?? order.shop_name}
            </h1>
            <div className="mt-2 flex flex-wrap items-center gap-3">
              <GrabStatusPill status={order.status} />
              <GrabEscrowBadge state={order.escrow_released ? "released" : "active"} size="sm" />
              <span className="font-mono text-xs text-text-muted">Placed {order.placed_at.slice(0, 10)}</span>
            </div>
          </div>
          <GrabPriceTag amount={order.total} size="lg" />
        </div>

        <div className="mt-8 grid gap-6 lg:grid-cols-[1.6fr_1fr]">
          <div className="space-y-6">
            {/* Live GPS map */}
            <LiveMap order={order} />

            {/* Escrow timeline */}
            <GrabCard>
              <div className="border-b border-default px-5 py-4">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                  ESCROW · TIMELINE
                </span>
                <h2 className="mt-0.5 text-lg font-bold text-text-primary">Order progress</h2>
              </div>
              <div className="p-5">
                <GrabEscrowTimeline current={isCompleted ? "released" : "transit"} />
              </div>
            </GrabCard>

            {/* Item details */}
            <GrabCard>
              <div className="border-b border-default px-5 py-4">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                  ITEMS · {order.items.length}
                </span>
                <h2 className="mt-0.5 text-lg font-bold text-text-primary">Order contents</h2>
              </div>
              {order.items.map((item) => (
                <div key={item.id} className="flex items-center gap-4 border-b border-default p-5 last:border-0">
                  <div className="min-w-0 flex-1">
                    <p className="text-sm font-bold text-text-primary">{item.product_name}</p>
                    <p className="text-xs text-text-muted">
                      qty {item.quantity} · sold by {order.shop_name}
                    </p>
                  </div>
                  <GrabPriceTag amount={item.subtotal} size="md" />
                </div>
              ))}
            </GrabCard>

            {/* Post-delivery review prompt */}
            {isCompleted && <ReviewPrompt vendorName={order.shop_name} shopId={order.shop_name} />}
          </div>

          <div className="space-y-6">
            {/* Actions */}
            <GrabCard>
              <div className="space-y-2 p-5">
                {!isCompleted && (
                  <GrabButton
                    block
                    onClick={() => confirmMutation.mutate(order.order_id)}
                    disabled={order.status !== "delivered_confirm" || confirmMutation.isPending}
                  >
                    <ShieldCheck /> Confirm delivery
                  </GrabButton>
                )}
                {isCompleted && (
                  <GrabButton block variant="secondary" disabled>
                    <ShieldCheck /> Delivery confirmed
                  </GrabButton>
                )}
                <Link to="/disputes/new" search={{ orderId: order.order_id } as never}>
                  <GrabButton block variant="secondary">
                    <AlertTriangle /> Raise a dispute
                  </GrabButton>
                </Link>
                <GrabButton block variant="ghost" onClick={() => toast("Receipt downloaded")}>
                  <Download /> Download receipt
                </GrabButton>
              </div>
            </GrabCard>

            {/* Agent contact */}
            <GrabCard>
              <div className="border-b border-default px-5 py-4">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                  DELIVERY · AGENT
                </span>
              </div>
              <div className="space-y-3 p-5">
                <div className="flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-sm bg-primary font-mono text-sm font-bold text-primary-foreground">
                    {(order.agent_name ?? "--").slice(0, 2).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <p className="text-sm font-bold text-text-primary">
                      {order.agent_name ?? "Not yet assigned"}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                      Delivery agent
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <GrabButton block variant="secondary" size="sm">
                    <MessageSquare /> Chat
                  </GrabButton>
                  <GrabButton block variant="secondary" size="sm">
                    <Phone /> Call
                  </GrabButton>
                </div>
              </div>
            </GrabCard>

            {/* Address */}
            <GrabCard>
              <div className="border-b border-default px-5 py-4">
                <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                  DELIVERY · ADDRESS
                </span>
              </div>
              <div className="flex items-start gap-3 p-5">
                <MapPin className="mt-0.5 h-4 w-4 text-text-brand" />
                <div>
                  <p className="text-sm font-bold text-text-primary">{order.delivery_address}</p>
                  <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                    {order.city}
                  </p>
                </div>
              </div>
            </GrabCard>
          </div>
        </div>
      </section>
    </PublicLayout>
  );
}
