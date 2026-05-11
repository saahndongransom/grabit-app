import { useMemo } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  ChevronRight,
  Search,
  ShieldCheck,
  Truck,
  Smartphone,
  Shirt,
  Home as HomeIcon,
  Utensils,
  Bike,
  Sparkles,
  Flame,
  Clock,
  Tag,
  Star,
} from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useProducts } from "@/hooks/use-api";
import type { ApiProduct } from "@/lib/services";
import { GrabButton, GrabBadge, GrabProductCard, GrabPriceTag, GrabCard } from "@/components/grab";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "GrabIT — Shop electronics, fashion, home & more in Cameroon" },
      {
        name: "description",
        content:
          "Cameroon's escrow-secured marketplace. Shop thousands of products from verified vendors with Mobile Money, fast delivery and buyer protection.",
      },
      { property: "og:title", content: "GrabIT — Cameroon's marketplace" },
      {
        property: "og:description",
        content:
          "Shop electronics, fashion, home goods and more from verified Cameroonian vendors.",
      },
    ],
  }),
  component: HomePage,
});

const CATEGORY_TILES = [
  { name: "Electronics", icon: <Smartphone className="h-5 w-5" />, count: "2.4K items" },
  { name: "Fashion", icon: <Shirt className="h-5 w-5" />, count: "1.8K items" },
  { name: "Home", icon: <HomeIcon className="h-5 w-5" />, count: "960 items" },
  { name: "Food", icon: <Utensils className="h-5 w-5" />, count: "420 items" },
  { name: "Sports", icon: <Bike className="h-5 w-5" />, count: "330 items" },
];

function HomePage() {
  const { data: productsPage } = useProducts({ ordering: "-created_at" });
  const products = productsPage?.results ?? [];

  const featured = useMemo(() => products.slice(0, 4), [products]);
  const trending = useMemo(() => products.slice(2, 6), [products]);
  const newArrivals = useMemo(() => products.slice(4, 8), [products]);
  const dealOfDay = products[3] ?? null;

  return (
    <PublicLayout>
      <SearchHero />
      <CategoryStrip />
      {dealOfDay && <PromoRow dealOfDay={dealOfDay} />}
      <ProductRow
        title="Featured products"
        eyebrow="Curated"
        icon={<Sparkles className="h-3.5 w-3.5" />}
        products={featured}
      />
      <ProductRow
        title="Trending now"
        eyebrow="Hot"
        icon={<Flame className="h-3.5 w-3.5" />}
        products={trending}
        accent
      />
      <ProductRow
        title="New arrivals"
        eyebrow="Fresh"
        icon={<Clock className="h-3.5 w-3.5" />}
        products={newArrivals}
      />
      <TrustFooterStrip />
    </PublicLayout>
  );
}

/* ──────────────────────────── Search hero ──────────────────────────── */
function SearchHero() {
  return (
    <section className="border-b border-default bg-subtle/40">
      <div className="container-page py-8 md:py-12">
        <div className="grid items-center gap-6 lg:grid-cols-[1.4fr_1fr]">
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-brand">
              <span className="mr-2 inline-block h-px w-6 align-middle bg-text-brand" />
              SHOP CAMEROON · ESCROW-SECURED
            </p>
            <h1 className="mt-3 text-3xl font-extrabold leading-tight tracking-tight text-text-primary sm:text-4xl md:text-5xl">
              Find anything. Pay safely. <span className="text-text-brand">Get it delivered.</span>
            </h1>
            <p className="mt-3 max-w-xl text-sm leading-relaxed text-text-secondary md:text-base">
              Thousands of products from verified vendors across Cameroon — payment held in escrow
              until you confirm delivery.
            </p>

            <form
              onSubmit={(e) => e.preventDefault()}
              className="mt-6 flex max-w-2xl items-stretch overflow-hidden rounded-md border border-default bg-card shadow-sm"
              role="search"
            >
              <div className="relative flex-1">
                <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-text-muted" />
                <input
                  type="search"
                  placeholder="Search for headphones, dresses, espresso machines…"
                  aria-label="Search products"
                  className="h-12 w-full bg-transparent pl-10 pr-3 text-sm text-text-primary placeholder:text-text-muted focus:outline-none"
                />
              </div>
              <Link
                to="/browse"
                className="inline-flex h-12 items-center justify-center bg-primary px-6 text-sm font-bold text-primary-foreground transition-colors hover:bg-primary/90"
              >
                Search
              </Link>
            </form>

            <div className="mt-4 flex flex-wrap items-center gap-x-4 gap-y-2 text-xs text-text-muted">
              <span className="font-mono font-bold uppercase tracking-wider text-text-secondary">
                POPULAR:
              </span>
              {["Headphones", "Ankara dresses", "Espresso machines", "Solar power banks"].map(
                (q) => (
                  <Link
                    key={q}
                    to="/browse"
                    className="rounded-sm border border-default bg-card px-2.5 py-1 text-xs text-text-secondary transition-colors hover:border-primary hover:text-text-brand"
                  >
                    {q}
                  </Link>
                ),
              )}
            </div>
          </div>

          {/* Right-side promo card */}
          <div className="hidden lg:block">
            <div className="relative overflow-hidden rounded-md border border-primary bg-primary p-6 text-primary-foreground">
              <div
                className="absolute -right-10 -top-10 h-44 w-44 rounded-full bg-white/10 blur-2xl"
                aria-hidden
              />
              <p className="font-mono text-[10px] font-bold uppercase tracking-[0.2em] opacity-80">
                NEW VENDOR · WELCOME OFFER
              </p>
              <h2 className="mt-3 text-2xl font-extrabold tracking-tight">
                10% off your first order
              </h2>
              <p className="mt-2 text-sm opacity-90">
                Use code <span className="font-mono font-bold">GRAB10</span> on any verified-vendor
                purchase.
              </p>
              <Link to="/browse" className="mt-5 inline-block">
                <GrabButton size="sm" variant="secondary">
                  Shop now <ArrowRight className="h-3.5 w-3.5" />
                </GrabButton>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────── Category strip ──────────────────────────── */
function CategoryStrip() {
  return (
    <section className="container-page py-8">
      <div className="mb-4 flex items-center justify-between">
        <h2 className="text-base font-bold text-text-primary">Shop by category</h2>
        <Link
          to="/browse"
          className="inline-flex items-center gap-1 font-mono text-xs font-bold uppercase tracking-wider text-text-brand hover:underline"
        >
          View all <ChevronRight className="h-3.5 w-3.5" />
        </Link>
      </div>
      <div className="grab-stagger grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
        {CATEGORY_TILES.map((c, i) => (
          <Link
            key={c.name}
            to="/browse"
            style={{ ["--i" as never]: i } as React.CSSProperties}
            className="group grab-lift flex items-center gap-3 rounded-md border border-default bg-card p-4 hover:border-primary"
          >
            <span className="grid h-11 w-11 shrink-0 place-items-center rounded-sm border border-default bg-subtle text-text-brand transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
              {c.icon}
            </span>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-text-primary">{c.name}</p>
              <p className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                {c.count}
              </p>
            </div>
          </Link>
        ))}
      </div>
    </section>
  );
}

/* ──────────────────────────── Promo row ──────────────────────────── */
function PromoRow({ dealOfDay }: { dealOfDay: ApiProduct }) {
  return (
    <section className="container-page grid gap-4 pb-8 md:grid-cols-3">
      {/* Deal of the day — featured product */}
      <div className="md:col-span-2">
        <GrabCard className="overflow-hidden">
          <div className="grid grid-cols-1 sm:grid-cols-[1fr_1.1fr]">
            <div className="relative aspect-[4/3] overflow-hidden bg-subtle sm:aspect-auto">
              <img
                src={dealOfDay.primary_image ?? "https://images.unsplash.com/photo-1518444065439-e933c06ce9cd?auto=format&fit=crop&w=400&q=70"}
                alt={dealOfDay.name}
                className="h-full w-full object-cover"
              />
              <div className="absolute left-3 top-3">
                <GrabBadge tone="primary" icon={<Flame />}>
                  Deal of the day
                </GrabBadge>
              </div>
            </div>
            <div className="flex flex-col justify-between p-5 sm:p-7">
              <div>
                <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-brand">
                  {dealOfDay.category} · {dealOfDay.city}
                </p>
                <h3 className="mt-2 text-xl font-bold leading-tight text-text-primary sm:text-2xl">
                  {dealOfDay.name}
                </h3>
                <p className="mt-2 text-sm text-text-secondary">{dealOfDay.description ?? ""}</p>
                <div className="mt-3 inline-flex items-center gap-1 text-xs font-bold text-text-primary">
                  <Star className="h-3.5 w-3.5 fill-[var(--color-warning)] text-[var(--color-warning)]" />
                  {dealOfDay.rating}{" "}
                  <span className="text-text-muted">({dealOfDay.reviews_count} reviews)</span>
                </div>
              </div>
              <div className="mt-5 flex flex-wrap items-end justify-between gap-3">
                <div>
                  <GrabPriceTag amount={dealOfDay.price} size="xl" />
                </div>
                <Link to="/product/$productId" params={{ productId: String(dealOfDay.id) }}>
                  <GrabButton size="md">
                    Shop deal <ArrowRight className="h-4 w-4" />
                  </GrabButton>
                </Link>
              </div>
            </div>
          </div>
        </GrabCard>
      </div>

      {/* Side promos */}
      <div className="grid gap-4">
        <PromoCard
          icon={<ShieldCheck className="h-4 w-4" />}
          eyebrow="ESCROW PROTECTED"
          title="Pay only when delivered"
          body="We hold every payment until you confirm."
          to="/browse"
          cta="Shop with confidence"
        />
        <PromoCard
          icon={<Truck className="h-4 w-4" />}
          eyebrow="FAST DELIVERY"
          title="Same-day in major cities"
          body="Douala, Yaoundé, Bamenda & Buea."
          to="/browse"
          cta="See products"
          tone="surface"
        />
      </div>
    </section>
  );
}

function PromoCard({
  icon,
  eyebrow,
  title,
  body,
  to,
  cta,
  tone = "subtle",
}: {
  icon: React.ReactNode;
  eyebrow: string;
  title: string;
  body: string;
  to: "/browse";
  cta: string;
  tone?: "subtle" | "surface";
}) {
  return (
    <Link
      to={to}
      className={`group grab-lift flex flex-col rounded-md border border-default p-5 hover:border-primary ${tone === "subtle" ? "bg-subtle/60" : "bg-card"}`}
    >
      <div className="flex items-center gap-2">
        <span className="grid h-8 w-8 place-items-center rounded-sm border border-default bg-card text-text-brand">
          {icon}
        </span>
        <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
          {eyebrow}
        </span>
      </div>
      <h3 className="mt-3 text-base font-bold text-text-primary">{title}</h3>
      <p className="mt-1 text-sm text-text-secondary">{body}</p>
      <span className="mt-4 inline-flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-text-brand">
        {cta}{" "}
        <ChevronRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-0.5" />
      </span>
    </Link>
  );
}

/* ──────────────────────────── Product rows ──────────────────────────── */
function ProductRow({
  title,
  eyebrow,
  icon,
  products,
  accent = false,
}: {
  title: string;
  eyebrow: string;
  icon: React.ReactNode;
  products: ApiProduct[];
  accent?: boolean;
}) {
  return (
    <section className={`${accent ? "border-y border-default bg-subtle/30" : ""}`}>
      <div className="container-page py-10">
        <div className="mb-6 flex items-end justify-between gap-4">
          <div>
            <p className="inline-flex items-center gap-1.5 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-brand">
              {icon} {eyebrow}
            </p>
            <h2 className="mt-1 text-2xl font-extrabold tracking-tight text-text-primary sm:text-3xl">
              {title}
            </h2>
          </div>
          <Link
            to="/browse"
            className="hidden items-center gap-1 font-mono text-xs font-bold uppercase tracking-wider text-text-brand hover:underline sm:inline-flex"
          >
            See all <ChevronRight className="h-3.5 w-3.5" />
          </Link>
        </div>
        <div className="grab-stagger grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-4">
          {products.map((p, i) => (
            <div key={p.id} style={{ ["--i" as never]: i } as React.CSSProperties}>
              <GrabProductCard product={p} />
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

/* ──────────────────────────── Trust strip (footer of homepage) ──────────────────────────── */
function TrustFooterStrip() {
  const items = [
    {
      icon: <ShieldCheck className="h-5 w-5" />,
      t: "Escrow on every order",
      b: "Money held until you confirm",
    },
    {
      icon: <Truck className="h-5 w-5" />,
      t: "Fast & tracked delivery",
      b: "Same-day in major cities",
    },
    { icon: <Tag className="h-5 w-5" />, t: "Verified vendors", b: "1,820 KYC-checked sellers" },
    {
      icon: <Sparkles className="h-5 w-5" />,
      t: "Mobile Money native",
      b: "MTN MoMo & Orange Money",
    },
  ];
  return (
    <section className="border-t border-default bg-subtle/40">
      <div className="container-page grid gap-4 py-10 sm:grid-cols-2 lg:grid-cols-4">
        {items.map((i) => (
          <div key={i.t} className="flex items-start gap-3">
            <span className="grid h-10 w-10 shrink-0 place-items-center rounded-sm border border-default bg-card text-text-brand">
              {i.icon}
            </span>
            <div>
              <p className="text-sm font-bold text-text-primary">{i.t}</p>
              <p className="text-xs text-text-secondary">{i.b}</p>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
