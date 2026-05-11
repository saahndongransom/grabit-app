import { createFileRoute } from "@tanstack/react-router";
import { Mail, Phone, MapPin } from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { SectionHeading } from "@/components/marketing/SectionHeading";
import { GrabButton, GrabField, GrabInput, GrabTextarea, GrabCard } from "@/components/grab";

export const Route = createFileRoute("/contact")({
  head: () => ({
    meta: [
      { title: "Contact — GrabIT" },
      {
        name: "description",
        content: "Get in touch with the GrabIT team. We typically respond within one hour.",
      },
      { property: "og:title", content: "Contact GrabIT" },
      {
        property: "og:description",
        content: "Email, phone and visit details for GrabIT in Douala, Cameroon.",
      },
    ],
  }),
  component: ContactPage,
});

function ContactPage() {
  return (
    <PublicLayout>
      <section className="container-page py-20">
        <div className="grid gap-12 lg:grid-cols-[1fr_1.2fr]">
          <div>
            <SectionHeading
              eyebrow="Contact"
              title="We're here to help."
              description="Questions about an order, becoming a vendor or partnering with us? Reach out and we'll get back fast."
            />
            <ul className="mt-8 space-y-3">
              <ContactRow
                icon={<Mail className="h-4 w-4" />}
                title="EMAIL"
                value="hello@grabit.cm"
              />
              <ContactRow
                icon={<Phone className="h-4 w-4" />}
                title="PHONE & WHATSAPP"
                value="+237 6 70 00 00 00"
              />
              <ContactRow
                icon={<MapPin className="h-4 w-4" />}
                title="OFFICE"
                value="Akwa, Douala — Cameroon"
              />
            </ul>
          </div>
          <GrabCard rail tone="primary">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                toast.success("Message sent — we'll be in touch shortly.");
                (e.target as HTMLFormElement).reset();
              }}
              className="p-6 sm:p-8"
            >
              <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
                CONTACT FORM · v1
              </span>
              <h3 className="mt-1 text-xl font-bold text-text-primary">Send us a message</h3>
              <div className="mt-6 grid gap-4 sm:grid-cols-2">
                <GrabField label="Your name" required>
                  <GrabInput required />
                </GrabField>
                <GrabField label="Email" required>
                  <GrabInput type="email" required />
                </GrabField>
              </div>
              <div className="mt-4">
                <GrabField label="Subject" required>
                  <GrabInput required />
                </GrabField>
              </div>
              <div className="mt-4">
                <GrabField label="Message" required>
                  <GrabTextarea rows={5} required />
                </GrabField>
              </div>
              <GrabButton type="submit" size="lg" className="mt-6 w-full sm:w-auto">
                Send message
              </GrabButton>
            </form>
          </GrabCard>
        </div>
      </section>
    </PublicLayout>
  );
}

function ContactRow({
  icon,
  title,
  value,
}: {
  icon: React.ReactNode;
  title: string;
  value: string;
}) {
  return (
    <li>
      <GrabCard interactive>
        <div className="flex items-start gap-3 p-4">
          <span className="grid h-9 w-9 place-items-center rounded-sm border border-default bg-subtle text-text-brand">
            {icon}
          </span>
          <div>
            <p className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
              {title}
            </p>
            <p className="mt-0.5 font-medium text-text-primary">{value}</p>
          </div>
        </div>
      </GrabCard>
    </li>
  );
}
