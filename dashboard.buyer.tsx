import { createFileRoute, Link } from "@tanstack/react-router";
import {
  Package,
  ShoppingBag,
  ShieldCheck,
  ArrowRight,
  Star,
  BellRing,
  Search,
  Truck,
  Users,
  BadgeCheck,
} from "lucide-react";
import { toast } from "sonner";
import {
  DashboardShell,
  DashSectionHeader,
  DashAlert,
} from "@/components/dashboard/DashboardShell";
import { BUYER_NAV_GROUPS, BUYER_USER } from "@/components/dashboard/buyer-nav";
import { useOrders, useFollowedShops, useShops, useConfirmDelivery } from "@/hooks/use-api";
import {
  GrabStatCard,
  GrabStatusPill,
  GrabButton,
  GrabCard,
  GrabPriceTag,
  GrabBadge,
  GrabEscrowTimeline,
} from "@/components/grab";

export const Route = createFileRoute("/dashboard/buyer")({
  head: () => ({ meta: [{ title: "Buyer dashboard — GrabIT" }] }),
  component: BuyerDashboard,
});

function BuyerDashboard() {
  const { data: ordersPage } = useOrders();
  const { data: followedPage } = useFollowedShops();
  const { data: shopsPage } = useShops();
  const confirmMutation = useConfirmDelivery();

  const orders = ordersPage?.results ?? [];
  const followedShops = followedPage?.results ?? [];
  const recommendedShops = shopsPage?.results?.slice(0, 3) ?? [];

  const activeOrders = orders.filter((o) => !["completed", "cancelled"].includes(o.status));
  const inEscrow = orders
    .filter((o) => o.status === "paid_escrow" || o.status === "in_transit" || o.status === "preparing")
    .reduce((s, o) => s + o.total, 0);
  const lifetimeSpent = orders
    .filter((o) => o.status === "completed")
    .reduce((s, o) => s + o.total, 0);

  const pendingConfirm = orders.find((o) => o.status === "delivered_confirm");

  const action = (
    <Link to="/browse">
      <GrabButton>
        <Search /> Continue shopping
      </GrabButton>
    </Link>
  );

  return (
    <DashboardShell
      title="Welcome back"
      subtitle="Track orders, manage your wishlist, and confirm deliveries."
      role="Buyer"
      user={BUYER_USER}
      groups={BUYER_NAV_GROUPS}
      actions={action}
      alert={
        pendingConfirm && (
          <DashAlert
            tone="warning"
            title={`Action needed — confirm receipt for order ${pendingConfirm.order_id}`}
            description="Escrow will auto-release in 48 hours if no action is taken."
            action={
              <GrabButton
                onClick={() => confirmMutation.mutate(pendingConfirm.order_id)}
                disabled={confirmMutation.isPending}
              >
                Confirm now
              </GrabButton>
            }
          />
        )
      }
    >
      {/* KPI cluster */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <GrabStatCard
          code="ORD"
          label="Active orders"
          value={String(activeOrders.length)}
          tone="primary"
          icon={<Package />}
          spark={[1, 2, 1, 3, 2, 4, 2]}
        />
        <GrabStatCard
          code="ESC"
          label="In escrow"
          value={
            <>
              <span className="grab-num">{inEscrow.toLocaleString()}</span>{" "}
              <span className="text-sm font-mono text-text-muted">XAF</span>
            </>
          }
          icon={<ShieldCheck />}
        />
        <GrabStatCard
          code="LTV"
          label="Lifetime spent"
          value={
            <>
              <span className="grab-num">{lifetimeSpent.toLocaleString()}</span>{" "}
              <span className="text-sm font-mono text-text-muted">XAF</span>
            </>
          }
          icon={<ShoppingBag />}
        />
        <GrabStatCard
          code="SAV"
          label="Following"
          value={String(followedShops.length)}
          icon={<BellRing />}
          delta="shops"
          trend="flat"
          tone="success"
        />
      </div>

      {/* Shops you follow */}
      {followedShops.length > 0 && (
        <GrabCard>
          <div className="flex items-center justify-between border-b border-default px-5 py-4">
            <DashSectionHeader
              eyebrow="SOCIAL · FOLLOWING"
              title="Shops you follow"
              description="Get notified when they drop new products or change prices."
            />
            <Link
              to="/dashboard/buyer/following"
              className="font-mono text-xs font-bold uppercase tracking-wider text-text-brand hover:underline"
            >
              Manage →
            </Link>
          </div>
          <div className="grid gap-px bg-default sm:grid-cols-2">
            {followedShops.map((shop) => (
              <Link key={shop.id} to="/shop/$shopId" params={{ shopId: shop.handle }}>
                <div className="flex items-center gap-4 bg-card p-4 transition-colors hover:bg-subtle">
                  <img
                    src={shop.logo ?? ""}
                    alt=""
                    className="h-12 w-12 rounded-sm border border-default object-cover"
                  />
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-1.5">
                      <p className="text-sm font-bold text-text-primary">{shop.name}</p>
                      {shop.is_verified && (
                        <BadgeCheck className="h-3.5 w-3.5 text-[var(--color-info)]" />
                      )}
                    </div>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                      {shop.city} · {shop.category}
                    </p>
                    <div className="mt-1 flex items-center gap-3 text-xs text-text-secondary">
                      <span className="inline-flex items-center gap-1">
                        <Star className="h-3 w-3 text-[var(--color-warning)]" />
                        {shop.rating}
                      </span>
                      <span className="inline-flex items-center gap-1">
                        <Users className="h-3 w-3" />
                        {shop.followers_count.toLocaleString()} followers
                      </span>
                    </div>
                  </div>
                  <ArrowRight className="h-4 w-4 shrink-0 text-text-muted" />
                </div>
              </Link>
            ))}
          </div>
          <div className="border-t border-default px-5 py-3">
            <Link
              to="/discover"
              className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-wider text-text-brand hover:underline"
            >
              Discover more shops <ArrowRight className="h-3 w-3" />
            </Link>
          </div>
        </GrabCard>
      )}

      {/* Recommended vendors */}
      <GrabCard>
        <div className="flex items-center justify-between border-b border-default px-5 py-4">
          <DashSectionHeader
            eyebrow="DISCOVER · FOR YOU"
            title="Recommended vendors"
            description="Top-rated shops on GrabIT."
          />
          <Link
            to="/vendors"
            className="font-mono text-xs font-bold uppercase tracking-wider text-text-brand hover:underline"
          >
            All vendors →
          </Link>
        </div>
        <div className="grid gap-px bg-default sm:grid-cols-3">
          {recommendedShops.map((v) => (
            <Link key={v.id} to="/shop/$shopId" params={{ shopId: v.handle }}>
              <div className="bg-card p-5 transition-colors hover:bg-subtle">
                <span className="font-mono text-[10px] uppercase tracking-[0.14em] text-text-muted">
                  {v.category}
                </span>
                <p className="mt-1 text-sm font-bold text-text-primary">{v.name}</p>
                <div className="mt-2 flex items-center gap-3 text-xs text-text-secondary">
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3 w-3 text-[var(--color-warning)]" />
                    {v.rating}
                  </span>
                  <span className="inline-flex items-center gap-1">
                    <Truck className="h-3 w-3" />
                    {v.reviews_count} reviews
                  </span>
                </div>
              </div>
            </Link>
          ))}
        </div>
      </GrabCard>
    </DashboardShell>
  );
}

