import { createFileRoute, Link } from "@tanstack/react-router";
import { Lock, Database, Eye, UserCheck, Mail } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { GrabCard, GrabCardEyebrow, GrabCardHeader, GrabCardTitle } from "@/components/grab";

export const Route = createFileRoute("/privacy")({
  head: () => ({
    meta: [
      { title: "Privacy Policy — GrabIT" },
      {
        name: "description",
        content:
          "How GrabIT collects, uses, stores and protects your personal data across Cameroon's escrow-secured marketplace.",
      },
      { property: "og:title", content: "Privacy Policy — GrabIT" },
      {
        property: "og:description",
        content: "Read how GrabIT handles your data, payments and identity verification.",
      },
    ],
  }),
  component: PrivacyPage,
});

const PRINCIPLES = [
  {
    code: "01",
    icon: <Lock className="h-4 w-4" />,
    title: "Encryption by default",
    body: "All data in transit uses TLS 1.3. Sensitive fields like ID numbers and payout details are encrypted at rest.",
  },
  {
    code: "02",
    icon: <Database className="h-4 w-4" />,
    title: "Data minimisation",
    body: "We only collect what's required to operate your account, process payments and resolve disputes.",
  },
  {
    code: "03",
    icon: <Eye className="h-4 w-4" />,
    title: "No selling of data",
    body: "We never sell or rent your personal information to third parties for advertising.",
  },
  {
    code: "04",
    icon: <UserCheck className="h-4 w-4" />,
    title: "Your rights",
    body: "Access, correct, export or delete your data at any time from your dashboard or by contacting us.",
  },
];

const SECTIONS = [
  {
    h: "1. Information we collect",
    p: "Account details (name, phone, email), KYC documents (national ID for vendors and agents), transaction history, device and usage data, and any messages you exchange through the platform. We collect mobile-money phone numbers solely to process payments and payouts via MTN MoMo and Orange Money.",
  },
  {
    h: "2. How we use your information",
    p: "To create and secure your account, process escrow-protected transactions, match buyers with delivery agents, prevent fraud, comply with Cameroonian law, and improve the product. We also use it to send transactional notifications (order updates, escrow releases, dispute alerts).",
  },
  {
    h: "3. Sharing with third parties",
    p: "We share the minimum necessary data with payment processors (MTN, Orange), delivery partners assigned to your order, and law-enforcement authorities when legally required. Vendors and agents only see the buyer information needed to fulfil an order.",
  },
  {
    h: "4. Escrow and dispute records",
    p: "Transaction records are retained for at least 5 years to comply with financial regulations. Dispute evidence (photos, chats, delivery proofs) is retained for the lifetime of the dispute plus 2 years.",
  },
  {
    h: "5. Cookies and analytics",
    p: "We use first-party cookies for session management and a privacy-respecting analytics tool to understand aggregate usage. We do not use third-party advertising trackers.",
  },
  {
    h: "6. Your choices",
    p: "You can update your profile, manage notification preferences, request a full data export or close your account from the dashboard at any time. Closing your account anonymises personal data while preserving the financial audit trail.",
  },
  {
    h: "7. Children",
    p: "GrabIT is not intended for users under 18. We do not knowingly collect data from minors.",
  },
  {
    h: "8. Changes to this policy",
    p: "We will notify you via email or in-app banner at least 14 days before any material change takes effect.",
  },
];

function PrivacyPage() {
  return (
    <PublicLayout>
      <section className="container-page py-20">
        <SectionHeading
          eyebrow="Privacy policy"
          title="Your data is yours. We're just looking after it."
          description="This policy explains exactly what we collect, why we collect it, and how we keep it safe. Last updated 12 April 2026."
        />

        <div className="mt-12 grid gap-5 lg:grid-cols-2 xl:grid-cols-4">
          {PRINCIPLES.map((p) => (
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
                  <h3 className="text-base font-bold text-text-primary">
                    Questions about your data?
                  </h3>
                  <p className="mt-1 text-sm text-text-secondary">
                    Reach our Data Protection Officer at{" "}
                    <a
                      href="mailto:privacy@grabit.cm"
                      className="font-semibold text-text-brand hover:underline"
                    >
                      privacy@grabit.cm
                    </a>{" "}
                    or via our{" "}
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
