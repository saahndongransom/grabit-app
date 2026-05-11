import { createFileRoute, Link } from "@tanstack/react-router";
import { Loader2 } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { useShops } from "@/hooks/use-api";
import { GrabVendorCard } from "@/components/grab";

export const Route = createFileRoute("/vendors")({
  head: () => ({
    meta: [
      { title: "Verified vendors — GrabIT" },
      { name: "description", content: "Browse vetted shops across Cameroon, organized by category and city." },
      { property: "og:title", content: "Vendors on GrabIT" },
      { property: "og:description", content: "Discover trusted Cameroonian businesses on GrabIT." },
    ],
  }),
  component: VendorsPage,
});

function VendorsPage() {
  const { data, isLoading, isError } = useShops();
  const shops = data?.results ?? [];

  // Map ApiShop → GrabVendorCard prop shape
  const vendors = shops.map((s) => ({
    id: s.handle,
    name: s.name,
    city: s.city,
    premium: s.is_verified,
    image: s.logo ?? s.banner ?? `https://images.unsplash.com/photo-1441986300917-64674bd600d8?w=200&q=70`,
    count: s.reviews_count,
    rating: parseFloat(s.rating),
  }));

  return (
    <PublicLayout>
      <section className="container-page py-16">
        <SectionHeading
          eyebrow="Vendors"
          title="Verified shops you can trust"
          description="Every premium vendor is identity-verified and rated by real buyers."
        />

        {isLoading ? (
          <div className="mt-10 flex items-center justify-center gap-2 text-text-muted">
            <Loader2 className="h-5 w-5 animate-spin" /> Loading shops…
          </div>
        ) : isError ? (
          <div className="mt-10 text-center text-sm text-text-muted">
            Could not load vendors. Make sure the backend is running.
          </div>
        ) : vendors.length === 0 ? (
          <div className="mt-10 text-center text-sm text-text-muted">
            No vendors yet. Be the first to{" "}
            <Link to="/sell" className="font-bold text-text-brand hover:underline">open a shop</Link>.
          </div>
        ) : (
          <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {vendors.map((v) => (
              <GrabVendorCard key={v.id} vendor={v} />
            ))}
          </div>
        )}
      </section>
    </PublicLayout>
  );
}
