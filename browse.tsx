import { useMemo, useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Search, SlidersHorizontal, ShieldCheck, X, RotateCcw, Loader2 } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { CATEGORIES, CITIES } from "@/data/products";
import { useProducts } from "@/hooks/use-api";
import type { ApiProduct } from "@/lib/services";
import type { Product } from "@/types/models";
import {
  GrabProductCard,
  GrabButton,
  GrabInput,
  GrabSegmented,
  GrabCard,
  GrabCheckbox,
} from "@/components/grab";
import { cn } from "@/lib/utils";

type Sort = "trust" | "price" | "rating";
type BrowseSearch = { q?: string; cat?: string; city?: string; sort?: Sort; min?: number; max?: number; rating?: number; verified?: boolean };

export const Route = createFileRoute("/browse")({
  head: () => ({
    meta: [
      { title: "Browse products — GrabIT" },
      { name: "description", content: "Explore thousands of products from verified Cameroonian vendors." },
    ],
  }),
  validateSearch: (raw: Record<string, unknown>): BrowseSearch => {
    const sortRaw = typeof raw.sort === "string" ? raw.sort : undefined;
    const sort: Sort | undefined = sortRaw === "trust" || sortRaw === "price" || sortRaw === "rating" ? sortRaw : undefined;
    const num = (v: unknown) => { const n = typeof v === "string" ? Number(v) : typeof v === "number" ? v : NaN; return Number.isFinite(n) ? n : undefined; };
    return {
      q: typeof raw.q === "string" ? raw.q : undefined,
      cat: typeof raw.cat === "string" ? raw.cat : undefined,
      city: typeof raw.city === "string" ? raw.city : undefined,
      sort,
      min: num(raw.min),
      max: num(raw.max),
      rating: num(raw.rating),
      verified: raw.verified === true || raw.verified === "true",
    };
  },
  component: BrowsePage,
});

// Adapter: map ApiProduct → frontend Product shape
function toProduct(p: ApiProduct): Product {
  return {
    id: String(p.id),
    name: p.name,
    price: p.price,
    image: p.primary_image ?? `https://images.unsplash.com/photo-1518444065439-e933c06ce9cd?auto=format&fit=crop&w=400&q=70`,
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

const PRICE_MAX = 200000;

function BrowsePage() {
  const search = Route.useSearch();
  const navigate = useNavigate({ from: "/browse" });
  const { data, isLoading, isError } = useProducts();

  const q = search.q ?? "";
  const cat = search.cat ?? "All";
  const city = search.city ?? "All cities";
  const sort: Sort = search.sort ?? "trust";
  const minPrice = search.min ?? 0;
  const maxPrice = search.max ?? PRICE_MAX;
  const minRating = search.rating ?? 0;
  const verifiedOnly = search.verified ?? false;

  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const setSearch = (next: Partial<BrowseSearch>) => {
    navigate({
      search: (prev) => {
        const merged = { ...prev, ...next };
        const out: BrowseSearch = {};
        if (merged.q) out.q = merged.q;
        if (merged.cat && merged.cat !== "All") out.cat = merged.cat;
        if (merged.city && merged.city !== "All cities") out.city = merged.city;
        if (merged.sort && merged.sort !== "trust") out.sort = merged.sort;
        if (merged.min && merged.min > 0) out.min = merged.min;
        if (merged.max && merged.max < PRICE_MAX) out.max = merged.max;
        if (merged.rating && merged.rating > 0) out.rating = merged.rating;
        if (merged.verified) out.verified = true;
        return out;
      },
      replace: true,
    });
  };

  // All API products mapped to frontend shape
  const allProducts = useMemo(() => (data?.results ?? []).map(toProduct), [data]);

  const results = useMemo(() => {
    return allProducts.filter((p) => {
      if (cat !== "All" && p.category.toLowerCase() !== cat.toLowerCase()) return false;
      if (city !== "All cities" && p.city !== city) return false;
      if (p.price < minPrice || p.price > maxPrice) return false;
      if (p.rating < minRating) return false;
      if (verifiedOnly && !p.premium) return false;
      if (q && !`${p.name} ${p.vendor}`.toLowerCase().includes(q.toLowerCase())) return false;
      return true;
    }).sort((a, b) => {
      if (sort === "price") return a.price - b.price;
      if (sort === "rating") return b.rating - a.rating;
      return Number(b.premium) - Number(a.premium);
    });
  }, [allProducts, q, cat, city, sort, minPrice, maxPrice, minRating, verifiedOnly]);

  const clearAll = () => navigate({ search: {} as BrowseSearch, replace: true });

  const activeChips = [
    q && { label: `"${q}"`, clear: () => setSearch({ q: undefined }) },
    cat !== "All" && { label: cat, clear: () => setSearch({ cat: undefined }) },
    city !== "All cities" && { label: city, clear: () => setSearch({ city: undefined }) },
    minRating > 0 && { label: `${minRating}★ & up`, clear: () => setSearch({ rating: undefined }) },
    verifiedOnly && { label: "Verified only", clear: () => setSearch({ verified: undefined }) },
    (minPrice > 0 || maxPrice < PRICE_MAX) && { label: `${minPrice.toLocaleString()} – ${maxPrice.toLocaleString()} XAF`, clear: () => setSearch({ min: undefined, max: undefined }) },
  ].filter(Boolean) as { label: string; clear: () => void }[];

  const filterPanel = (
    <div className="space-y-4">
      <FilterGroup title="Search">
        <GrabInput value={q} onChange={(e) => setSearch({ q: e.target.value || undefined })} placeholder="Name, vendor…" leading={<Search className="h-4 w-4" />} />
      </FilterGroup>
      <FilterGroup title="Category">
        <ul className="space-y-1">
          {CATEGORIES.map((c) => (
            <li key={c}>
              <button type="button" onClick={() => setSearch({ cat: c === "All" ? undefined : c })}
                className={cn("flex w-full items-center justify-between rounded-sm px-2 py-1.5 text-left text-sm transition-colors",
                  cat === c ? "bg-accent font-bold text-accent-foreground" : "text-text-secondary hover:bg-subtle hover:text-text-primary")}>
                <span>{c}</span>
                <span className="grab-num text-[10px] text-text-muted">
                  {c === "All" ? allProducts.length : allProducts.filter((p) => p.category.toLowerCase() === c.toLowerCase()).length}
                </span>
              </button>
            </li>
          ))}
        </ul>
      </FilterGroup>
      <FilterGroup title="City">
        <select value={city} onChange={(e) => setSearch({ city: e.target.value === "All cities" ? undefined : e.target.value })}
          className="h-9 w-full rounded-sm border border-default bg-surface px-2 text-sm text-text-primary grab-focus">
          {CITIES.map((c) => <option key={c}>{c}</option>)}
        </select>
      </FilterGroup>
      <FilterGroup title="Price (XAF)">
        <div className="flex items-center gap-2">
          <input type="number" min={0} max={PRICE_MAX} step={1000} value={minPrice} onChange={(e) => setSearch({ min: Number(e.target.value) || undefined })} className="h-9 w-full rounded-sm border border-default bg-surface px-2 text-xs text-text-primary grab-focus" aria-label="Min price" />
          <span className="text-text-muted">–</span>
          <input type="number" min={0} max={PRICE_MAX} step={1000} value={maxPrice} onChange={(e) => setSearch({ max: Number(e.target.value) || undefined })} className="h-9 w-full rounded-sm border border-default bg-surface px-2 text-xs text-text-primary grab-focus" aria-label="Max price" />
        </div>
        <input type="range" min={0} max={PRICE_MAX} step={5000} value={maxPrice} onChange={(e) => setSearch({ max: Number(e.target.value) })} className="mt-3 w-full accent-primary" aria-label="Max price slider" />
      </FilterGroup>
      <FilterGroup title="Rating">
        <ul className="space-y-1">
          {[4, 3, 2, 0].map((r) => (
            <li key={r}>
              <button type="button" onClick={() => setSearch({ rating: r === 0 ? undefined : r })}
                className={cn("flex w-full items-center gap-2 rounded-sm px-2 py-1.5 text-left text-sm transition-colors", minRating === r ? "bg-accent font-bold text-accent-foreground" : "text-text-secondary hover:bg-subtle hover:text-text-primary")}>
                {r === 0 ? "Any rating" : (<><span className="text-[var(--color-warning)]">{"★".repeat(r)}</span><span className="text-text-muted">{"★".repeat(5 - r)}</span><span className="ml-1">& up</span></>)}
              </button>
            </li>
          ))}
        </ul>
      </FilterGroup>
      <FilterGroup title="Trust">
        <GrabCheckbox label="Verified vendors only" checked={verifiedOnly} onChange={(e) => setSearch({ verified: e.target.checked || undefined })} />
      </FilterGroup>
      {activeChips.length > 0 && (
        <button type="button" onClick={clearAll} className="inline-flex items-center gap-1.5 text-xs font-bold text-text-brand hover:underline">
          <RotateCcw className="h-3 w-3" /> Clear all filters
        </button>
      )}
    </div>
  );

  return (
    <PublicLayout>
      <section className="border-b border-default bg-subtle">
        <div className="container-page py-12">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
            CATALOG · {data?.count ?? "…"} ITEMS · LIVE
          </span>
          <h1 className="mt-2 text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl">Browse products</h1>
          <p className="mt-2 max-w-xl text-text-secondary">All listings are escrow-secured. Verified shops are prioritized in search results.</p>
        </div>
      </section>

      <section className="container-page py-10">
        <div className="grid gap-6 lg:grid-cols-[260px_1fr] lg:gap-8">
          <aside className="hidden lg:sticky lg:top-24 lg:block lg:self-start">
            <GrabCard>
              <div className="border-b border-default px-4 py-3"><span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">FILTERS</span></div>
              <div className="p-4">{filterPanel}</div>
            </GrabCard>
          </aside>

          <div className="min-w-0">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button type="button" onClick={() => setMobileFiltersOpen(true)} className="inline-flex h-9 items-center gap-1.5 rounded-md border border-default bg-card px-3 text-sm font-bold text-text-primary lg:hidden">
                  <SlidersHorizontal className="h-4 w-4" /> Filters
                  {activeChips.length > 0 && <span className="grab-num rounded-sm bg-primary px-1.5 py-0.5 text-[10px] text-primary-foreground">{activeChips.length}</span>}
                </button>
                <p className="font-mono text-xs uppercase tracking-wider text-text-muted">
                  {isLoading ? <Loader2 className="h-3 w-3 animate-spin inline" /> : <span className="grab-num font-bold text-text-primary">{results.length}</span>}{" "}results
                </p>
              </div>
              <GrabSegmented value={sort} onChange={(v) => setSearch({ sort: v as Sort })} size="sm"
                options={[{ value: "trust", label: <span className="inline-flex items-center gap-1.5"><ShieldCheck className="h-3 w-3" /> Trust</span> }, { value: "rating", label: "Rating" }, { value: "price", label: "Price ↑" }]} />
            </div>

            {activeChips.length > 0 && (
              <div className="mb-4 flex flex-wrap items-center gap-2">
                {activeChips.map((c) => (
                  <button key={c.label} type="button" onClick={c.clear} className="inline-flex h-7 items-center gap-1.5 rounded-sm border border-default bg-card px-2.5 text-xs font-semibold text-text-primary hover:border-primary hover:text-text-brand">
                    {c.label} <X className="h-3 w-3" />
                  </button>
                ))}
                <button type="button" onClick={clearAll} className="text-xs font-bold uppercase tracking-wider text-text-brand hover:underline">Clear all</button>
              </div>
            )}

            {isLoading ? (
              <div className="grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-2 xl:grid-cols-3">
                {Array.from({ length: 6 }).map((_, i) => (
                  <div key={i} className="animate-pulse rounded-lg bg-subtle h-64" />
                ))}
              </div>
            ) : isError ? (
              <GrabCard className="border-dashed">
                <div className="p-16 text-center">
                  <p className="text-xl font-bold text-text-primary">Could not load products</p>
                  <p className="mt-2 text-sm text-text-secondary">Make sure the backend server is running at {import.meta.env.VITE_API_URL ?? "http://localhost:8000"}.</p>
                </div>
              </GrabCard>
            ) : results.length === 0 ? (
              <GrabCard className="border-dashed">
                <div className="p-16 text-center">
                  <p className="text-xl font-bold text-text-primary">No matches</p>
                  <p className="mt-2 text-sm text-text-secondary">Try a broader search or remove some filters.</p>
                  {activeChips.length > 0 && (
                    <button type="button" onClick={clearAll} className="mt-4 inline-flex items-center gap-1.5 text-sm font-bold text-text-brand hover:underline">
                      <RotateCcw className="h-3.5 w-3.5" /> Clear all filters
                    </button>
                  )}
                </div>
              </GrabCard>
            ) : (
              <div className="grab-stagger grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-2 xl:grid-cols-3">
                {results.map((p, i) => (
                  <div key={p.id} style={{ ["--i" as never]: Math.min(i, 11) } as React.CSSProperties}>
                    <GrabProductCard product={p} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </section>

      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden" role="dialog" aria-modal="true" aria-label="Filters">
          <button type="button" aria-label="Close filters" onClick={() => setMobileFiltersOpen(false)} className="absolute inset-0 grab-anim-fade-in bg-black/45" />
          <div className="grab-anim-slide-down absolute inset-x-0 bottom-0 max-h-[85vh] overflow-y-auto rounded-t-xl border border-default bg-card pb-[env(safe-area-inset-bottom)] shadow-2xl">
            <div className="sticky top-0 flex items-center justify-between border-b border-default bg-card/95 px-4 py-3 backdrop-blur">
              <p className="font-mono text-[11px] font-bold uppercase tracking-[0.18em] text-text-secondary">Filters</p>
              <button type="button" onClick={() => setMobileFiltersOpen(false)} className="grid h-9 w-9 place-items-center rounded-md border border-default bg-surface text-text-secondary" aria-label="Close"><X className="h-4 w-4" /></button>
            </div>
            <div className="p-4">{filterPanel}</div>
            <div className="sticky bottom-0 border-t border-default bg-card p-4">
              <GrabButton block onClick={() => setMobileFiltersOpen(false)}>Show {results.length} {results.length === 1 ? "result" : "results"}</GrabButton>
            </div>
          </div>
        </div>
      )}
    </PublicLayout>
  );
}

function FilterGroup({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-2 font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-secondary">{title}</p>
      {children}
    </div>
  );
}
