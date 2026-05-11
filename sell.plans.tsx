import { createFileRoute, Link } from "@tanstack/react-router";
import { Check, Zap, Crown, ArrowLeft, TrendingUp } from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { SELLER_PLANS } from "@/data/dashboard";
import { GrabButton, GrabCard, GrabBadge, GrabPriceTag } from "@/components/grab";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/sell/plans")({
  head: () => ({
    meta: [
      { title: "Seller plans — GrabIT" },
      {
        name: "description",
        content:
          "Pick a plan that fits your shop. Lower fees, more visibility, and a verified-shop badge.",
      },
      { property: "og:title", content: "Seller plans · GrabIT" },
    ],
  }),
  component: PlansPage,
});

function PlansPage() {
  return (
    <PublicLayout>
      <section className="container-page py-12">
        <Link
          to="/sell"
          className="inline-flex items-center gap-1 text-sm font-medium text-text-secondary hover:text-text-primary"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Sell
        </Link>

        <div className="mt-4 max-w-2xl">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
            PRICING · SELLER
          </span>
          <h1 className="mt-1 text-4xl font-extrabold tracking-tight text-text-primary sm:text-5xl">
            Pick the plan that fits your shop
          </h1>
          <p className="mt-3 text-text-secondary">
            Pay less per sale as you grow. All plans include escrow, dispute resolution, and a
            buyer-trust badge.
          </p>
        </div>

        <div className="mt-12 grid gap-6 lg:grid-cols-3">
          {SELLER_PLANS.map((p) => (
            <GrabCard
              key={p.id}
              className={cn("flex flex-col", p.featured && "border-2 border-primary shadow-lg")}
            >
              {p.featured && (
                <div className="border-b border-default bg-primary px-5 py-2 text-center">
                  <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-primary-foreground">
                    ★ Most popular
                  </span>
                </div>
              )}
              <div className="space-y-4 p-6">
                <div className="flex items-center gap-2">
                  {p.id === "starter" && (
                    <span className="grid h-9 w-9 place-items-center rounded-sm bg-subtle text-text-secondary">
                      <Zap className="h-4 w-4" />
                    </span>
                  )}
                  {p.id === "growth" && (
                    <span className="grid h-9 w-9 place-items-center rounded-sm bg-[var(--color-accent)] text-text-brand">
                      <TrendingUp className="h-4 w-4" />
                    </span>
                  )}
                  {p.id === "premium" && (
                    <span className="grid h-9 w-9 place-items-center rounded-sm bg-[var(--color-warning-bg)] text-[var(--color-warning)]">
                      <Crown className="h-4 w-4" />
                    </span>
                  )}
                  <h2 className="text-xl font-extrabold text-text-primary">{p.name}</h2>
                </div>
                <div>
                  {p.price === 0 ? (
                    <p className="grab-num text-4xl font-extrabold text-text-primary">Free</p>
                  ) : (
                    <div className="flex items-baseline gap-2">
                      <GrabPriceTag amount={p.price} size="lg" />
                      <span className="font-mono text-xs text-text-muted">/{p.period}</span>
                    </div>
                  )}
                </div>
                <p className="text-sm text-text-secondary">{p.blurb}</p>
              </div>
              <ul className="flex-1 space-y-3 border-t border-default p-6">
                {p.features.map((f) => (
                  <li key={f} className="flex items-start gap-2 text-sm text-text-secondary">
                    <Check className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-success)]" />
                    <span>{f}</span>
                  </li>
                ))}
              </ul>
              <div className="border-t border-default p-5">
                <GrabButton
                  block
                  variant={p.featured ? "solid" : "secondary"}
                  disabled={p.cta === "Current plan"}
                  onClick={() => toast.success(`${p.name} plan selected (demo)`)}
                >
                  {p.cta}
                </GrabButton>
              </div>
            </GrabCard>
          ))}
        </div>

        {/* Compare strip */}
        <GrabCard className="mt-12">
          <div className="border-b border-default px-5 py-4">
            <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
              COMPARE · KEY FEATURES
            </span>
            <h2 className="mt-0.5 text-lg font-bold text-text-primary">All plans, side by side</h2>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-default bg-subtle">
                  <th className="px-5 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">
                    Feature
                  </th>
                  {SELLER_PLANS.map((p) => (
                    <th
                      key={p.id}
                      className="px-3 py-2 font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted"
                    >
                      {p.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-default">
                {[
                  ["Platform fee", "5%", "3.5%", "2.8%"],
                  ["Active products", "10", "Unlimited", "Unlimited"],
                  ["Boosted listings / week", "—", "1", "5"],
                  ["Verified-shop badge", "—", "—", "✓"],
                  ["Featured on Discover", "—", "—", "✓"],
                  ["Account manager", "—", "—", "✓"],
                ].map(([feat, ...vals]) => (
                  <tr key={feat} className="hover:bg-subtle">
                    <td className="px-5 py-3 font-semibold text-text-primary">{feat}</td>
                    {vals.map((v, i) => (
                      <td key={i} className="px-3 py-3 font-mono text-xs text-text-secondary">
                        {v}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </GrabCard>
      </section>
    </PublicLayout>
  );
}
