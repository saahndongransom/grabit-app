import { createFileRoute, Link } from "@tanstack/react-router";
import { Bike, Wallet, Clock, MapPin } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { GrabButton, GrabBadge, GrabCard } from "@/components/grab";

export const Route = createFileRoute("/deliver")({
  head: () => ({
    meta: [
      { title: "Become a GrabIT delivery agent" },
      {
        name: "description",
        content: "Earn flexible income delivering orders for trusted vendors across Cameroon.",
      },
      { property: "og:title", content: "Become a delivery agent — GrabIT" },
      {
        property: "og:description",
        content: "Flexible hours, daily payouts, all of Cameroon's marketplace at your wheels.",
      },
    ],
  }),
  component: DeliverPage,
});

const PERKS = [
  {
    icon: <Wallet className="h-4 w-4" />,
    t: "Daily earnings",
    b: "Get paid on every confirmed delivery.",
  },
  {
    icon: <Clock className="h-4 w-4" />,
    t: "Flexible hours",
    b: "Accept orders that fit your schedule.",
  },
  {
    icon: <MapPin className="h-4 w-4" />,
    t: "Stay local",
    b: "Deliver only in cities you choose.",
  },
  {
    icon: <Bike className="h-4 w-4" />,
    t: "Any vehicle",
    b: "Bike, motorbike, or car — all welcome.",
  },
];

function DeliverPage() {
  return (
    <PublicLayout>
      <section className="container-page py-20">
        <div className="grid gap-10 lg:grid-cols-2 lg:items-center">
          <div>
            <GrabBadge tone="primary">Delivery agents</GrabBadge>
            <h1 className="mt-6 text-5xl font-extrabold tracking-tight text-text-primary sm:text-6xl">
              Drive your own income with GrabIT.
            </h1>
            <p className="mt-5 max-w-xl text-lg text-text-secondary">
              Pick up orders from verified vendors and deliver them to buyers across your city.
              Flexible hours, daily payouts.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link to="/signup">
                <GrabButton size="lg" className="w-full sm:w-auto">
                  Apply now
                </GrabButton>
              </Link>
              <Link to="/dashboard/agent">
                <GrabButton size="lg" variant="secondary" className="w-full sm:w-auto">
                  Preview agent app
                </GrabButton>
              </Link>
            </div>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            {PERKS.map((c) => (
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
    </PublicLayout>
  );
}
