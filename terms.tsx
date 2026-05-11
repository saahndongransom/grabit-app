import { createFileRoute, Link } from "@tanstack/react-router";
import { Scale, Gavel, ShieldCheck, Wallet, Mail } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { GrabCard, GrabCardEyebrow, GrabCardHeader, GrabCardTitle } from "@/components/grab";

export const Route = createFileRoute("/terms")({
  head: () => ({
    meta: [
      { title: "Terms of Service — GrabIT" },
      {
        name: "description",
        content:
          "The rules that govern your use of GrabIT — Cameroon's escrow-secured marketplace for buyers, vendors and delivery agents.",
      },
      { property: "og:title", content: "Terms of Service — GrabIT" },
      {
        property: "og:description",
        content: "Read the terms covering accounts, escrow, payments, disputes and refunds.",
      },
    ],
  }),
  component: TermsPage,
});

const PILLARS = [
  {
    code: "01",
    icon: <ShieldCheck className="h-4 w-4" />,
    title: "Escrow protects everyone",
    body: "Funds are held by GrabIT until the buyer confirms delivery — or the dispute team rules.",
  },
  {
    code: "02",
    icon: <Wallet className="h-4 w-4" />,
    title: "Clear fees",
    body: "Commission and mobile-money fees are shown before checkout. No hidden charges.",
  },
  {
    code: "03",
    icon: <Gavel className="h-4 w-4" />,
    title: "Fair disputes",
    body: "Both sides can submit evidence. Decisions are made by trained reviewers within 72 hours.",
  },
];

const SECTIONS = [
  {
    h: "1. Acceptance of terms",
    p: "By creating an account or using GrabIT you agree to these Terms and our Privacy Policy. If you don't agree, please don't use the service.",
  },
  {
    h: "2. Eligibility",
    p: "You must be at least 18 years old and resident in Cameroon to buy, sell or deliver on GrabIT. Vendors and delivery agents must complete identity verification (KYC).",
  },
  {
    h: "3. Your account",
    p: "Keep your login credentials and OTPs confidential. You're responsible for everything that happens under your account. Notify us immediately at security@grabit.cm if you suspect unauthorised access.",
  },
  {
    h: "4. Listings & prohibited items",
    p: "Vendors are responsible for the accuracy of listings (price, condition, description, photos). Prohibited items include weapons, illegal drugs, counterfeit goods, live animals, hazardous materials and anything restricted by Cameroonian law.",
  },
  {
    h: "5. Payments & escrow",
    p: "All payments are processed via MTN Mobile Money or Orange Money and held in escrow by GrabIT. Funds are released to the vendor once the buyer confirms delivery, or automatically after 72 hours if no dispute is raised. Vendor payouts are processed within 24 hours of release.",
  },
  {
    h: "6. Fees & commission",
    p: "GrabIT charges a commission of 5–8% per transaction depending on the vendor plan, plus the mobile-money operator fee. Delivery agents receive a per-trip payout. Full pricing is visible before every checkout and on the Sell plans page.",
  },
  {
    h: "7. Delivery & returns",
    p: "Delivery agents are independent partners. The buyer must inspect the item at handover. Returns are accepted within 24 hours of delivery for items not as described, defective, or damaged in transit.",
  },
  {
    h: "8. Disputes",
    p: "Either party may open a dispute within 72 hours of delivery via the Disputes page. Submit photos, chats and any other evidence. The GrabIT team will review and issue a decision within 72 hours. Decisions are final but may be escalated to legal mediation.",
  },
  {
    h: "9. Suspension & termination",
    p: "We may suspend or terminate accounts that violate these Terms, attempt fraud, or harm other users. You can close your account at any time from the dashboard.",
  },
  {
    h: "10. Limitation of liability",
    p: "GrabIT is a marketplace; we don't manufacture or own the items sold. Our liability per transaction is limited to the amount held in escrow for that order. We are not liable for indirect or consequential damages.",
  },
  {
    h: "11. Governing law",
    p: "These Terms are governed by the laws of the Republic of Cameroon. Any dispute that cannot be resolved amicably will be submitted to the courts of Douala.",
  },
  {
    h: "12. Contact",
    p: "Questions about these Terms? Email legal@grabit.cm or use the contact page.",
  },
];

function TermsPage() {
  return (
    <PublicLayout>
      <section className="container-page py-20">
        <SectionHeading
          eyebrow="Terms of service"
          title="The rules that keep GrabIT fair for everyone."
          description="These Terms govern how buyers, vendors and delivery agents use GrabIT. Last updated 12 April 2026."
        />

        <div className="mt-12 grid gap-5 lg:grid-cols-3">
          {PILLARS.map((p) => (
            <GrabCard key={p.code} rail tone="primary" interactive>
              <GrabCardHeader>
                <div>
                  <GrabCardEyebrow>{p.code}</GrabCardEyebrow>
                  <GrabCardTitle className="mt-1 normal-case tracking-normal text-base">
                    {p.title}
                  </GrabCardTitle>
                </div>
                <span className="grid h-9 w-9 place-items-center rounded-sm border border-default bg-subtle text-text-brand">
                  {p.icon}
                </span>
              </GrabCardHeader>
              <div className="p-5 pt-0">
                <p className="text-sm leading-relaxed text-text-secondary">{p.body}</p>
              </div>
            </GrabCard>
          ))}
        </div>

        <div className="mt-16 grid gap-10 lg:grid-cols-[260px_1fr]">
          <aside className="lg:sticky lg:top-24 lg:self-start">
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
              ON THIS PAGE
            </p>
            <ul className="mt-4 space-y-2 border-l border-default pl-4 text-sm">
              {SECTIONS.map((s) => (
                <li key={s.h}>
                  <a
                    href={`#${slug(s.h)}`}
                    className="text-text-secondary transition-colors hover:text-text-brand"
                  >
                    {s.h}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
          <article className="space-y-10">
            {SECTIONS.map((s) => (
              <div key={s.h} id={slug(s.h)} className="scroll-mt-24">
                <h2 className="text-xl font-bold text-text-primary">{s.h}</h2>
                <p className="mt-3 text-sm leading-relaxed text-text-secondary">{s.p}</p>
              </div>
            ))}

            <div className="rounded-sm border border-default bg-subtle p-6">
              <div className="flex items-start gap-3">
                <span className="grid h-9 w-9 place-items-center rounded-sm border border-default bg-background text-text-brand">
                  <Mail className="h-4 w-4" />
                </span>
                <div>
                  <h3 className="text-base font-bold text-text-primary">Need clarification?</h3>
                  <p className="mt-1 text-sm text-text-secondary">
                    Email{" "}
                    <a
                      href="mailto:legal@grabit.cm"
                      className="font-semibold text-text-brand hover:underline"
                    >
                      legal@grabit.cm
                    </a>{" "}
                    or visit our{" "}
                    <Link to="/contact" className="font-semibold text-text-brand hover:underline">
                      contact page
                    </Link>
                    .
                  </p>
                </div>
              </div>
            </div>
          </article>
        </div>

        <p className="mt-10 flex items-center gap-2 text-xs text-text-muted">
          <Scale className="h-3.5 w-3.5" />
          GrabIT SARL · RCCM/DLA/2026/B/00123 · Akwa, Douala — Cameroon
        </p>
      </section>
    </PublicLayout>
  );
}

function slug(s: string) {
  return s
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/(^-|-$)/g, "");
}
