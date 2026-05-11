import { createFileRoute, Link } from "@tanstack/react-router";
import { Store, Star, Users, Heart, ArrowRight, BadgeCheck, Loader2 } from "lucide-react";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { BUYER_NAV_GROUPS, BUYER_USER } from "@/components/dashboard/buyer-nav";
import { useFollowedShops, useFollowShop } from "@/hooks/use-api";
import { GrabCard, GrabBadge, GrabButton, GrabStatCard } from "@/components/grab";

export const Route = createFileRoute("/dashboard/buyer_/following")({
  head: () => ({ meta: [{ title: "Following — Buyer — GrabIT" }] }),
  component: BuyerFollowingPage,
});

function BuyerFollowingPage() {
  const { data, isLoading } = useFollowedShops();
  const { mutate: follow } = useFollowShop();
  const shops = data?.results ?? [];

  return (
    <DashboardShell
      title="Followed shops"
      subtitle="Stay up to date with your favourite vendors."
      role="Buyer"
      user={BUYER_USER}
      groups={BUYER_NAV_GROUPS}
    >
      <div className="grid gap-4 sm:grid-cols-3">
        <GrabStatCard code="FOL" label="Shops followed" value={String(shops.length)} tone="primary" />
        <GrabStatCard code="VER" label="Verified shops" value={String(shops.filter((s) => s.is_verified).length)} tone="success" />
        <GrabStatCard code="NEW" label="New this week" value="—" />
      </div>

      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow="FOLLOWING · ALL SHOPS" title="Your followed shops" />
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center p-16 gap-2 text-text-muted"><Loader2 className="h-5 w-5 animate-spin" /> Loading…</div>
        ) : shops.length === 0 ? (
          <div className="p-12 text-center">
            <p className="text-sm font-bold text-text-primary">You haven't followed any shops yet.</p>
            <Link to="/vendors" className="mt-3 inline-block"><GrabButton size="sm">Browse vendors</GrabButton></Link>
          </div>
        ) : (
          <div className="divide-y divide-default">
            {shops.map((s) => (
              <div key={s.id} className="flex items-center gap-4 p-4">
                <div className="h-12 w-12 overflow-hidden rounded-sm border border-default bg-subtle shrink-0">
                  {s.logo ? <img src={s.logo} alt="" className="h-full w-full object-cover" /> : (
                    <span className="h-full w-full grid place-items-center font-mono font-bold text-text-muted text-lg">{s.name.charAt(0)}</span>
                  )}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="text-sm font-bold text-text-primary truncate">{s.name}</p>
                    {s.is_verified && <BadgeCheck className="h-4 w-4 text-[var(--color-info)] shrink-0" />}
                  </div>
                  <p className="text-xs text-text-muted">{s.city} · {s.category}</p>
                  <div className="mt-1 flex items-center gap-3 text-xs text-text-secondary">
                    <span className="flex items-center gap-1"><Star className="h-3 w-3 text-[var(--color-warning)]" />{s.rating}</span>
                    <span className="flex items-center gap-1"><Users className="h-3 w-3" />{s.followers_count} followers</span>
                  </div>
                </div>
                <div className="flex shrink-0 gap-2">
                  <button onClick={() => follow({ handle: s.handle, following: true })}
                    className="grid h-8 w-8 place-items-center rounded-md border border-default text-[var(--color-error)] hover:bg-subtle"
                    aria-label="Unfollow">
                    <Heart className="h-4 w-4 fill-current" />
                  </button>
                  <Link to="/shop/$shopId" params={{ shopId: s.handle }}>
                    <GrabButton variant="secondary" size="sm"><ArrowRight className="h-3.5 w-3.5" /></GrabButton>
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </GrabCard>
    </DashboardShell>
  );
}
