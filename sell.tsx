import { createFileRoute, Link } from "@tanstack/react-router";
import { ShieldCheck, TrendingUp, Megaphone, BarChart3 } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { GrabButton, GrabBadge, GrabCard, GrabCardEyebrow } from "@/components/grab";

export const Route = createFileRoute("/sell")({
  head: () => ({
    meta: [
      { title: "Sell on GrabIT — Open your shop" },
      {
        name: "description",
        content:
          "Reach thousands of buyers across Cameroon. List free or go premium for verified placement.",
      },
      { property: "og:title", content: "Sell on GrabIT" },
      {
        property: "og:description",
        content: "Open a free or premium shop. Get paid securely through escrow.",
      },
    ],
  }),
  component: SellPage,
});

const FEATURES = [
  {
    icon: <TrendingUp className="h-4 w-4" />,
    t: "Get more sales",
    b: "Premium shops appear first in every search.",
  },
  {
    icon: <ShieldCheck className="h-4 w-4" />,
    t: "Protected payments",
    b: "Escrow protects you from fake orders.",
  },
  {
    icon: <Megaphone className="h-4 w-4" />,
    t: "Built-in marketing",
    b: "Featured placements and seasonal boosts.",
  },
  {
    icon: <BarChart3 className="h-4 w-4" />,
    t: "Real analytics",
    b: "Track sales, customers and trends in one view.",
  },
];

function SellPage() {
  return (
    <PublicLayout>
      <section className="relative overflow-hidden border-b border-default bg-subtle">
        <div className="absolute inset-0 grab-grid" aria-hidden />
        <div className="container-page relative grid gap-10 py-20 lg:grid-cols-2">
          <div>
            <GrabBadge tone="primary">For vendors</GrabBadge>
            <h1 className="mt-6 text-5xl font-extrabold tracking-tight text-text-primary sm:text-6xl">
              Open a shop. Reach all of Cameroon.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-text-secondary">
              Whether you sell electronics, fashion, food or anything in between — GrabIT brings
              buyers, handles delivery and protects you with escrow.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/signup">
                <GrabButton size="lg" className="w-full sm:w-auto">
                  Open free shop
                </GrabButton>
              </Link>
              <Link to="/dashboard/vendor">
                <GrabButton size="lg" variant="secondary" className="w-full sm:w-auto">
                  Preview vendor dashboard
                </GrabButton>
              </Link>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {FEATURES.map((c) => (
              <GrabCard key={c.t} interactive>
                <div className="p-5">
                  <span className="grid h-9 w-9 place-items-center rounded-sm border border-default bg-subtle text-text-brand">
                    {c.icon}
                  </span>
                  <h3 className="mt-4 text-base font-bold text-text-primary">{c.t}</h3>
                  <p className="mt-1 text-sm text-text-secondary">{c.b}</p>
                </div>
              </GrabCard>
            ))}
          </div>
        </div>
      </section>

      <section className="container-page py-20">
        <SectionHeading
          align="center"
          eyebrow="Process"
          title="Three steps to your first sale"
          description="No fees to get started. List your products in minutes."
        />
        <div className="mt-12 grid gap-5 md:grid-cols-3">
          {[
            {
              n: "01",
              t: "Create your shop",
              b: "Sign up, add a logo and description. Free or premium.",
            },
            {
              n: "02",
              t: "List your products",
              b: "Add images, prices and stock. Categorize for better discovery.",
            },
            {
              n: "03",
              t: "Get orders & paid",
              b: "Prepare orders. Get paid as soon as buyers confirm delivery.",
            },
          ].map((s) => (
            <GrabCard key={s.n} rail tone="primary">
              <div className="p-6">
                <GrabCardEyebrow>STEP {s.n}</GrabCardEyebrow>
                <p className="grab-num mt-1 text-5xl font-extrabold text-text-brand/30">{s.n}</p>
                <h3 className="mt-4 text-lg font-bold text-text-primary">{s.t}</h3>
                <p className="mt-2 text-sm text-text-secondary">{s.b}</p>
              </div>
            </GrabCard>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
