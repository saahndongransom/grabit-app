import { createFileRoute } from "@tanstack/react-router";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { GrabCard, GrabCardEyebrow, GrabCardTitle, GrabCardHeader } from "@/components/grab";
import { Target, Heart, Shield } from "lucide-react";

export const Route = createFileRoute("/about")({
  head: () => ({
    meta: [
      { title: "About — GrabIT" },
      {
        name: "description",
        content: "GrabIT exists to bring trust and convenience to commerce in Cameroon.",
      },
      { property: "og:title", content: "About GrabIT" },
      {
        property: "og:description",
        content: "Why we built Cameroon's escrow-secured marketplace.",
      },
    ],
  }),
  component: AboutPage,
});

const VALUES = [
  {
    code: "01",
    icon: <Target className="h-4 w-4" />,
    t: "Our mission",
    b: "Make every transaction in Cameroon safe by default.",
  },
  {
    code: "02",
    icon: <Heart className="h-4 w-4" />,
    t: "Our values",
    b: "Transparency, fairness and relentless focus on the customer.",
  },
  {
    code: "03",
    icon: <Shield className="h-4 w-4" />,
    t: "Our promise",
    b: "If we hold your money, we protect it. Period.",
  },
];

function AboutPage() {
  return (
    <PublicLayout>
      <section className="container-page py-20">
        <SectionHeading
          eyebrow="About us"
          title="Trust is the missing piece in commerce."
          description="GrabIT was founded in 2026 to fix one simple problem: buying and selling online in Cameroon was a leap of faith. Escrow changes that. Forever."
        />
        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {VALUES.map((c) => (
            <GrabCard key={c.code} rail tone="primary" interactive>
              <GrabCardHeader>
                <div>
                  <GrabCardEyebrow>{c.code}</GrabCardEyebrow>
                  <GrabCardTitle className="mt-1 normal-case tracking-normal text-lg">
                    {c.t}
                  </GrabCardTitle>
                </div>
                <span className="grid h-9 w-9 place-items-center rounded-sm border border-default bg-subtle text-text-brand">
                  {c.icon}
                </span>
              </GrabCardHeader>
              <div className="p-5">
                <p className="text-sm leading-relaxed text-text-secondary">{c.b}</p>
              </div>
            </GrabCard>
          ))}
        </div>
      </section>
    </PublicLayout>
  );
}
