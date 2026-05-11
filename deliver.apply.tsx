import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { ArrowLeft, ArrowRight, Check, Upload, MapPin, BadgeCheck, FileText } from "lucide-react";
import { toast } from "sonner";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { DELIVERY_ZONES } from "@/data/dashboard";
import { GrabButton, GrabCard, GrabField, GrabInput, GrabPhoneInput } from "@/components/grab";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/deliver/apply")({
  head: () => ({
    meta: [
      { title: "Become a delivery agent — GrabIT" },
      {
        name: "description",
        content:
          "Apply to deliver for GrabIT in Cameroon. Verify your ID, pick your zone, and start earning.",
      },
    ],
  }),
  component: AgentApply,
});

const STEPS = [
  { id: 1, label: "Identity" },
  { id: 2, label: "Documents" },
  { id: 3, label: "Zone" },
  { id: 4, label: "Review" },
] as const;

function AgentApply() {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [phone, setPhone] = useState("");
  const [zone, setZone] = useState<string>("");
  const [docs, setDocs] = useState<{ id: string; name: string; uploaded: boolean }[]>([
    { id: "id-front", name: "National ID — front", uploaded: false },
    { id: "id-back", name: "National ID — back", uploaded: false },
    { id: "selfie", name: "Selfie holding ID", uploaded: false },
    { id: "license", name: "Driver/rider licence (optional)", uploaded: false },
  ]);

  return (
    <PublicLayout>
      <section className="container-page max-w-3xl py-10">
        <Link
          to="/deliver"
          className="inline-flex items-center gap-1 text-sm font-medium text-text-secondary hover:text-text-primary"
        >
          <ArrowLeft className="h-4 w-4" /> Back to Deliver
        </Link>

        <div className="mt-4">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
            AGENT · ONBOARDING
          </span>
          <h1 className="mt-1 text-3xl font-extrabold tracking-tight text-text-primary sm:text-4xl">
            Become a GrabIT agent
          </h1>
          <p className="mt-2 text-sm text-text-secondary">
            Most applications are reviewed within 24 hours. You'll get a notification once you're
            approved.
          </p>
        </div>

        {/* Stepper */}
        <ol className="mt-8 grid grid-cols-4 gap-2">
          {STEPS.map((s) => {
            const done = s.id < step;
            const active = s.id === step;
            return (
              <li key={s.id} className="space-y-2">
                <div
                  className={cn(
                    "h-1 rounded-sm",
                    done ? "bg-primary" : active ? "bg-primary/50" : "bg-subtle",
                  )}
                />
                <div className="flex items-center gap-2">
                  <span
                    className={cn(
                      "grid h-5 w-5 place-items-center rounded-sm font-mono text-[10px] font-bold",
                      done
                        ? "bg-primary text-primary-foreground"
                        : active
                          ? "bg-text-primary text-background"
                          : "bg-subtle text-text-muted",
                    )}
                  >
                    {done ? <Check className="h-3 w-3" /> : s.id}
                  </span>
                  <span
                    className={cn(
                      "font-mono text-[10px] uppercase tracking-wider",
                      active ? "text-text-primary font-bold" : "text-text-muted",
                    )}
                  >
                    {s.label}
                  </span>
                </div>
              </li>
            );
          })}
        </ol>

        <GrabCard className="mt-6">
          {step === 1 && (
            <div className="space-y-5 p-6">
              <h2 className="text-lg font-bold text-text-primary">Tell us who you are</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <GrabField label="Full name" required>
                  <GrabInput name="name" required placeholder="Eric Ndongo" />
                </GrabField>
                <GrabField label="Date of birth" required>
                  <GrabInput type="date" required />
                </GrabField>
                <GrabField label="Phone number" required hint="MTN or Orange">
                  <GrabPhoneInput value={phone} onChange={(e) => setPhone(e.target.value)} />
                </GrabField>
                <GrabField label="Email" required>
                  <GrabInput type="email" required placeholder="you@email.cm" />
                </GrabField>
              </div>
              <div className="grid gap-4 sm:grid-cols-2">
                <GrabField label="Vehicle type" required>
                  <select className="h-10 w-full rounded-sm border border-default bg-surface px-3 text-sm text-text-primary grab-focus">
                    <option>Motorbike</option>
                    <option>Bicycle</option>
                    <option>Car</option>
                    <option>On foot</option>
                  </select>
                </GrabField>
                <GrabField label="Years of delivery experience">
                  <GrabInput type="number" defaultValue={1} min={0} />
                </GrabField>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-5 p-6">
              <h2 className="text-lg font-bold text-text-primary">Upload your documents</h2>
              <p className="text-sm text-text-secondary">
                Your documents are reviewed by our verification team. They are never shared.
              </p>
              <ul className="space-y-2">
                {docs.map((d) => (
                  <li
                    key={d.id}
                    className="flex items-center justify-between rounded-sm border border-default bg-subtle p-3"
                  >
                    <div className="flex items-center gap-3">
                      <span
                        className={cn(
                          "grid h-9 w-9 place-items-center rounded-sm",
                          d.uploaded
                            ? "bg-[var(--color-success-bg)] text-[var(--color-success)]"
                            : "bg-card text-text-muted border border-default",
                        )}
                      >
                        {d.uploaded ? (
                          <Check className="h-4 w-4" />
                        ) : (
                          <FileText className="h-4 w-4" />
                        )}
                      </span>
                      <span className="text-sm font-semibold text-text-primary">{d.name}</span>
                    </div>
                    <GrabButton
                      variant={d.uploaded ? "ghost" : "secondary"}
                      size="sm"
                      onClick={() =>
                        setDocs((arr) =>
                          arr.map((x) => (x.id === d.id ? { ...x, uploaded: !x.uploaded } : x)),
                        )
                      }
                    >
                      <Upload /> {d.uploaded ? "Replace" : "Upload"}
                    </GrabButton>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-5 p-6">
              <h2 className="text-lg font-bold text-text-primary">Pick your delivery zone</h2>
              <p className="text-sm text-text-secondary">
                You'll only get jobs in this zone. You can switch later from your dashboard.
              </p>
              <div className="grid gap-3 sm:grid-cols-2">
                {DELIVERY_ZONES.map((z) => (
                  <button
                    type="button"
                    key={z.id}
                    onClick={() => setZone(z.id)}
                    className={cn(
                      "rounded-sm border p-4 text-left transition-colors grab-focus",
                      zone === z.id
                        ? "border-primary bg-[var(--color-accent)]"
                        : "border-default bg-card hover:border-primary",
                    )}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-[10px] uppercase tracking-wider text-text-muted">
                        {z.city}
                      </span>
                      {zone === z.id && <Check className="h-4 w-4 text-text-brand" />}
                    </div>
                    <p className="mt-1 text-sm font-bold text-text-primary">{z.zone}</p>
                    <p className="mt-1 inline-flex items-center gap-1 font-mono text-[10px] text-text-secondary">
                      <MapPin className="h-3 w-3" /> {z.agents} active agents
                    </p>
                  </button>
                ))}
              </div>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5 p-6">
              <h2 className="text-lg font-bold text-text-primary">Review and submit</h2>
              <ul className="space-y-2 text-sm">
                <li className="flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-[var(--color-success)]" /> Identity captured
                </li>
                <li className="flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-[var(--color-success)]" />{" "}
                  {docs.filter((d) => d.uploaded).length}/{docs.length} documents uploaded
                </li>
                <li className="flex items-center gap-2">
                  <BadgeCheck className="h-4 w-4 text-[var(--color-success)]" /> Zone:{" "}
                  {DELIVERY_ZONES.find((z) => z.id === zone)?.zone ?? "Not selected"}
                </li>
              </ul>
              <div className="rounded-sm border border-default bg-subtle p-4 text-xs text-text-secondary">
                By submitting, you agree to GrabIT's{" "}
                <span className="font-bold text-text-primary">agent code of conduct</span> and
                consent to background checks where applicable.
              </div>
            </div>
          )}

          <div className="flex items-center justify-between border-t border-default p-5">
            <GrabButton
              variant="ghost"
              disabled={step === 1}
              onClick={() => setStep((s) => Math.max(1, s - 1))}
            >
              <ArrowLeft /> Back
            </GrabButton>
            {step < 4 ? (
              <GrabButton onClick={() => setStep((s) => Math.min(4, s + 1))}>
                Continue <ArrowRight />
              </GrabButton>
            ) : (
              <GrabButton
                onClick={() => {
                  toast.success("Application submitted — review within 24h");
                  navigate({ to: "/deliver" });
                }}
              >
                <BadgeCheck /> Submit application
              </GrabButton>
            )}
          </div>
        </GrabCard>
      </section>
    </PublicLayout>
  );
}
