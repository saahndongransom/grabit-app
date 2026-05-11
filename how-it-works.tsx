import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ShieldCheck,
  Truck,
  Wallet,
  Sparkles,
  AlertTriangle,
  MessageSquare,
  Plus,
} from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { GrabButton, GrabCard, GrabCardEyebrow } from "@/components/grab";

export const Route = createFileRoute("/how-it-works")({
  head: () => ({
    meta: [
      { title: "How it works — GrabIT" },
      {
        name: "description",
        content:
          "Escrow, verified delivery agents and Mobile Money payments — here's exactly how a GrabIT order works.",
      },
      { property: "og:title", content: "How GrabIT works" },
      {
        property: "og:description",
        content: "End-to-end trust for every transaction in Cameroon.",
      },
    ],
  }),
  component: HowItWorksPage,
});

const STEPS = [
  {
    code: "01",
    icon: <Sparkles className="h-4 w-4" />,
    title: "Place your order",
    body: "Browse listings, add to cart, and check out in under a minute.",
  },
  {
    code: "02",
    icon: <Wallet className="h-4 w-4" />,
    title: "Pay with Mobile Money",
    body: "Pay via MTN or Orange MoMo. Your funds are held by GrabIT — not the seller.",
  },
  {
    code: "03",
    icon: <ShieldCheck className="h-4 w-4" />,
    title: "Escrow activates",
    body: "The order is locked in. The vendor is notified to start preparing.",
  },
  {
    code: "04",
    icon: <Truck className="h-4 w-4" />,
    title: "Agent delivers",
    body: "A verified delivery agent picks up from the vendor and brings it to your door.",
  },
  {
    code: "05",
    icon: <ShieldCheck className="h-4 w-4" />,
    title: "Confirm to release",
    body: "Inspect your order. Confirm to release payment to the vendor and agent.",
  },
  {
    code: "06",
    icon: <AlertTriangle className="h-4 w-4" />,
    title: "Or open a dispute",
    body: "If something is wrong, raise a dispute within 72 hours. Our team mediates.",
  },
];

const FAQ = [
  {
    q: "What is escrow?",
    a: "Escrow means GrabIT holds your money safely until you confirm you've received your order. The seller only gets paid once you're happy.",
  },
  {
    q: "Which payment methods do you support?",
    a: "MTN Mobile Money and Orange Money. Card and bank transfer support is on our roadmap.",
  },
  {
    q: "How long does delivery take?",
    a: "Most deliveries within Douala and Yaoundé arrive same-day. Other cities are typically next-day.",
  },
  {
    q: "What if I don't confirm?",
    a: "If you don't confirm within 72 hours of delivery, our team automatically reviews the order to protect both you and the vendor.",
  },
];

function HowItWorksPage() {
  return (
    <PublicLayout>
      <section className="container-page py-16 md:py-24">
        <SectionHeading
          align="center"
          eyebrow="How it works"
          title="Built around one simple promise"
          description="Money never moves to the seller until you say so. That's escrow — and it's the heart of GrabIT."
        />

        <ol className="mt-14 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {STEPS.map((s) => (
            <li key={s.code}>
              <GrabCard rail tone="primary" interactive className="h-full">
                <div className="p-5">
                  <div className="flex items-center justify-between">
                    <span className="grid h-9 w-9 place-items-center rounded-sm border border-default bg-subtle text-text-brand">
                      {s.icon}
                    </span>
                    <GrabCardEyebrow>{s.code}</GrabCardEyebrow>
                  </div>
                  <h3 className="mt-5 text-lg font-bold text-text-primary">{s.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-text-secondary">{s.body}</p>
                </div>
              </GrabCard>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-subtle py-20">
        <div className="container-page grid gap-10 lg:grid-cols-[1fr_1.2fr] lg:gap-16">
          <SectionHeading
            eyebrow="Frequently asked"
            title="Questions, answered"
            description="Everything you need to know before your first order."
          />
          <dl className="space-y-3">
            {FAQ.map((item) => (
              <details
                key={item.q}
                className="group rounded-md border border-default bg-card p-5 open:shadow-md"
              >
                <summary className="flex cursor-pointer list-none items-center justify-between gap-4">
                  <dt className="text-base font-bold text-text-primary">{item.q}</dt>
                  <span className="grid h-7 w-7 place-items-center rounded-sm border border-default bg-subtle text-text-brand transition-transform group-open:rotate-45">
                    <Plus className="h-3.5 w-3.5" />
                  </span>
                </summary>
                <dd className="mt-3 text-sm leading-relaxed text-text-secondary">{item.a}</dd>
              </details>
            ))}
          </dl>
        </div>
      </section>

      <section className="container-page py-20">
        <GrabCard rail tone="primary">
          <div className="flex flex-col items-start gap-4 p-8 sm:flex-row sm:items-center sm:justify-between sm:p-12">
            <div className="max-w-xl">
              <GrabCardEyebrow>SUPPORT</GrabCardEyebrow>
              <h2 className="mt-1 text-3xl font-extrabold tracking-tight text-text-primary">
                Still have questions?
              </h2>
              <p className="mt-2 text-text-secondary">
                Talk to our team — we usually reply within an hour.
              </p>
            </div>
            <Link to="/contact">
              <GrabButton size="lg">
                <MessageSquare /> Contact us
              </GrabButton>
            </Link>
          </div>
        </GrabCard>
      </section>
    </PublicLayout>
  );
}
