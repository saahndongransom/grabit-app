import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Flame, Sparkles, TrendingUp, Star, Users, Heart, Zap } from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { useProducts, useShops, useFollowShop } from "@/hooks/use-api";
import { GrabProductCard, GrabCard, GrabBadge, GrabButton } from "@/components/grab";
import { cn } from "@/lib/utils";

const TRENDING_TAGS = ["Wireless earbuds", "Ankara fashion", "Solar power banks", "Espresso machines", "Sneakers", "Organic food"];
const RECOMMENDED_CATEGORIES = [
  { label: "Electronics", icon: "⚡", count: "2.4K" },
  { label: "Fashion", icon: "👗", count: "1.8K" },
  { label: "Home", icon: "🏠", count: "960" },
  { label: "Food", icon: "🍽", count: "420" },
];

export const Route = createFileRoute("/discover")({
  head: () => ({
    meta: [
      { title: "Discover — GrabIT" },
      {
        name: "description",
        content: "Trending products, popular shops, and fresh drops on GrabIT Cameroon.",
      },
      { property: "og:title", content: "Discover · GrabIT" },
      {
        property: "og:description",
        content: "Trending products and popular shops across Cameroon.",
      },
    ],
  }),
  component: DiscoverPage,
});

function DiscoverPage() {
  const [activeCategory, setActiveCategory] = useState<string | null>(null);

  const params = activeCategory ? { category: activeCategory } : undefined;
  const { data: productsPage } = useProducts(params);
  const { data: shopsPage } = useShops();
  const followMutation = useFollowShop();

  const products = productsPage?.results ?? [];
  const shops = shopsPage?.results ?? [];

  const trending = [...products].sort((a, b) => b.reviews_count - a.reviews_count).slice(0, 8);
  const fresh = [...products].slice(-4);

  return (
    <PublicLayout>
      {/* Hero */}
      <section className="container-page py-12">
        <SectionHeading
          eyebrow="Discover"
          title="What's hot on GrabIT this week"
          description="Trending across Cameroon — refreshed every hour."
        />

        {/* Trending tags */}
        <div className="mt-8 flex flex-wrap gap-2">
          {TRENDING_TAGS.map((t) => (
            <span
              key={t}
              className="inline-flex items-center gap-1 rounded-sm border border-default bg-card px-3 py-1.5 font-mono text-xs font-bold text-text-secondary"
            >
              <Flame className="h-3 w-3 text-[var(--color-warning)]" /> {t}
            </span>
          ))}
        </div>
      </section>

      {/* Personalized — category filter */}
      <section className="container-page py-4">
        <div className="mb-5 flex items-center gap-2">
          <Zap className="h-5 w-5 text-text-brand" />
          <h2 className="text-xl font-extrabold tracking-tight text-text-primary">
            Browse by interest
          </h2>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            onClick={() => setActiveCategory(null)}
            className={cn(
              "rounded-sm border px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-colors",
              activeCategory === null
                ? "border-primary bg-primary text-primary-foreground"
                : "border-default bg-card text-text-secondary hover:bg-subtle",
            )}
          >
            All
          </button>
          {RECOMMENDED_CATEGORIES.map((cat) => (
            <button
              key={cat.label}
              onClick={() => setActiveCategory(activeCategory === cat.label ? null : cat.label)}
              className={cn(
                "inline-flex items-center gap-2 rounded-sm border px-4 py-2 font-mono text-xs font-bold uppercase tracking-wider transition-colors",
                activeCategory === cat.label
                  ? "border-primary bg-primary text-primary-foreground"
                  : "border-default bg-card text-text-secondary hover:bg-subtle",
              )}
            >
              <span>{cat.icon}</span> {cat.label}
              <span
                className={cn(
                  "rounded-sm px-1.5 py-0.5 text-[9px]",
                  activeCategory === cat.label
                    ? "bg-primary-foreground/20 text-primary-foreground"
                    : "bg-subtle text-text-muted",
                )}
              >
                {cat.count}
              </span>
            </button>
          ))}
        </div>
      </section>

      {/* Trending now */}
      <section className="container-page py-8">
        <div className="mb-5 flex items-end justify-between">
          <div className="flex items-center gap-2">
            <TrendingUp className="h-5 w-5 text-text-brand" />
            <h2 className="text-xl font-extrabold tracking-tight text-text-primary">
              Trending now{" "}
              {activeCategory && <span className="text-text-brand"> · {activeCategory}</span>}
            </h2>
          </div>
          <Link
            to="/browse"
            className="font-mono text-xs font-bold uppercase tracking-wider text-text-brand hover:underline"
          >
            See all →
          </Link>
        </div>
        {trending.length > 0 ? (
          <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
            {trending.map((p, i) => (
              <div key={p.id} className="relative">
                <span className="absolute -top-2 left-2 z-10 grid h-7 w-7 place-items-center rounded-sm bg-text-primary font-mono text-xs font-bold text-background">
                  #{i + 1}
                </span>
                <GrabProductCard product={p} />
              </div>
            ))}
          </div>
        ) : (
          <GrabCard className="border-dashed">
            <div className="p-12 text-center text-text-muted">
              No products in this category yet.
            </div>
          </GrabCard>
        )}
      </section>

      {/* Popular shops — ranked */}
      <section className="container-page py-8">
        <div className="mb-5 flex items-center gap-2">
          <TrendingUp className="h-5 w-5 text-text-brand" />
          <h2 className="text-xl font-extrabold tracking-tight text-text-primary">
            Top rated shops
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-3">
          {shops.slice(0, 3).map((shop, idx) => (
            <GrabCard
              key={shop.id}
              className="overflow-hidden transition-transform hover:-translate-y-1"
            >
              <div className="relative h-32">
                <img src={shop.banner ?? "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=800&q=70"} alt="" className="h-full w-full object-cover" />
                <div className="absolute inset-0 bg-gradient-to-t from-card/95 to-transparent" />
                <span className="absolute right-3 top-3 grid h-7 w-7 place-items-center rounded-sm bg-card/90 font-mono text-xs font-bold text-text-primary">
                  #{idx + 1}
                </span>
                <div className="absolute bottom-3 left-3 flex items-center gap-2">
                  <img
                    src={shop.logo ?? ""}
                    alt=""
                    className="h-12 w-12 rounded-sm border-2 border-background object-cover"
                  />
                  <div>
                    <p className="text-sm font-extrabold text-text-primary">{shop.name}</p>
                    <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                      {shop.handle}
                    </p>
                  </div>
                </div>
              </div>
              <div className="flex items-center justify-between border-t border-default px-4 py-3 text-xs text-text-secondary">
                <span className="inline-flex items-center gap-1">
                  <Star className="h-3 w-3 text-[var(--color-warning)]" />
                  <span className="grab-num font-bold text-text-primary">{shop.rating}</span>
                </span>
                <span>{shop.followers_count.toLocaleString()} followers</span>
              </div>
              <div className="flex gap-2 px-4 pb-4">
                <Link to="/shop/$shopId" params={{ shopId: shop.handle }} className="flex-1">
                  <GrabButton block variant="secondary" size="sm">
                    View shop
                  </GrabButton>
                </Link>
                <GrabButton
                  variant={shop.is_following ? "solid" : "secondary"}
                  size="sm"
                  onClick={() => followMutation.mutate({ handle: shop.handle, following: shop.is_following })}
                >
                  <Heart className={cn("h-3.5 w-3.5", shop.is_following && "fill-current")} />
                  {shop.is_following ? "Following" : "Follow"}
                </GrabButton>
              </div>
            </GrabCard>
          ))}
        </div>
      </section>

      {/* Popular shops — full grid */}
      <section className="container-page py-8">
        <div className="mb-5 flex items-center gap-2">
          <Users className="h-5 w-5 text-text-brand" />
          <h2 className="text-xl font-extrabold tracking-tight text-text-primary">
            All popular shops
          </h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {shops.map((s) => (
            <Link key={s.id} to="/shop/$shopId" params={{ shopId: s.handle }}>
              <GrabCard className="overflow-hidden transition-transform hover:-translate-y-1">
                <div className="relative h-32">
                  <img src={s.banner ?? "https://images.unsplash.com/photo-1607082348824-0a96f2a4b9da?auto=format&fit=crop&w=800&q=70"} alt="" className="h-full w-full object-cover" />
                  <div className="absolute inset-0 bg-gradient-to-t from-card/95 to-transparent" />
                  <div className="absolute bottom-3 left-3 flex items-center gap-2">
                    <img
                      src={s.logo ?? ""}
                      alt=""
                      className="h-12 w-12 rounded-sm border-2 border-background object-cover"
                    />
                    <div>
                      <p className="text-sm font-extrabold text-text-primary">{s.name}</p>
                      <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                        {s.handle}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="flex items-center justify-between border-t border-default px-4 py-3 text-xs text-text-secondary">
                  <span className="inline-flex items-center gap-1">
                    <Star className="h-3 w-3 text-[var(--color-warning)]" />
                    <span className="grab-num font-bold text-text-primary">{s.rating}</span>
                  </span>
                  <span>
                    <span className="grab-num font-bold text-text-primary">
                      {s.followers_count.toLocaleString()}
                    </span>{" "}
                    followers
                  </span>
                  <GrabBadge
                    tone="primary"
                    onClick={(e) => {
                      e.preventDefault();
                      followMutation.mutate({ handle: s.handle, following: s.is_following });
                    }}
                  >
                    {s.is_following ? "Following" : "Follow"}
                  </GrabBadge>
                </div>
              </GrabCard>
            </Link>
          ))}
        </div>
      </section>

      {/* Fresh drops */}
      <section className="container-page pb-16 pt-8">
        <div className="mb-5 flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-text-brand" />
          <h2 className="text-xl font-extrabold tracking-tight text-text-primary">Fresh drops</h2>
        </div>
        <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {fresh.map((p) => (
            <GrabProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
