import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { toast } from "sonner";
import { Mail, Smartphone, ArrowLeft, ShieldCheck, CheckCircle2 } from "lucide-react";
import {
  GrabAuthShell,
  GrabButton,
  GrabField,
  GrabInput,
  GrabPhoneInput,
  GrabSegmented,
} from "@/components/grab";

export const Route = createFileRoute("/forgot-password")({
  head: () => ({
    meta: [
      { title: "Reset your password — GrabIT" },
      {
        name: "description",
        content: "Reset your GrabIT password securely via email link or mobile-money OTP.",
      },
    ],
  }),
  component: ForgotPasswordPage,
});

function ForgotPasswordPage() {
  const [mode, setMode] = useState<"email" | "phone">("email");
  const [step, setStep] = useState<"request" | "otp" | "done">("request");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [otp, setOtp] = useState("");

  return (
    <GrabAuthShell
      title="Reset your password"
      subtitle="AUTH · PASSWORD_RESET"
      pitch={{
        headline: "Locked out? It happens.",
        body: "Get back into your account in under a minute. We'll send a secure code to the contact you signed up with.",
      }}
    >
      {step === "done" ? (
        <DoneState mode={mode} target={mode === "email" ? email : phone} />
      ) : (
        <>
          <div className="mb-6">
            <GrabSegmented
              value={mode}
              onChange={(v) => {
                setMode(v as "email" | "phone");
                setStep("request");
              }}
              options={[
                {
                  value: "email",
                  label: (
                    <span className="inline-flex items-center gap-1.5">
                      <Mail className="h-3.5 w-3.5" /> Email link
                    </span>
                  ),
                },
                {
                  value: "phone",
                  label: (
                    <span className="inline-flex items-center gap-1.5">
                      <Smartphone className="h-3.5 w-3.5" /> Phone OTP
                    </span>
                  ),
                },
              ]}
            />
          </div>

          {step === "request" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (mode === "email") {
                  toast.success(`Reset link sent to ${email}`);
                  setStep("done");
                } else {
                  toast.success(`OTP sent to +237 ${phone}`);
                  setStep("otp");
                }
              }}
              className="space-y-5"
            >
              {mode === "email" ? (
                <GrabField
                  label="Email address"
                  hint="We'll email you a secure password-reset link valid for 30 minutes."
                  required
                >
                  <GrabInput
                    type="email"
                    placeholder="you@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                </GrabField>
              ) : (
                <GrabField
                  label="Phone number"
                  hint="We'll send a 6-digit code via SMS to your registered MoMo number."
                  required
                >
                  <GrabPhoneInput
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                  />
                </GrabField>
              )}

              <GrabButton type="submit" size="lg" block>
                {mode === "email" ? "Send reset link" : "Send OTP"}
              </GrabButton>

              <div className="flex items-center justify-between text-sm">
                <Link
                  to="/login"
                  className="inline-flex items-center gap-1.5 font-semibold text-text-secondary hover:text-text-brand"
                >
                  <ArrowLeft className="h-3.5 w-3.5" />
                  Back to sign in
                </Link>
                <Link to="/signup" className="font-semibold text-text-brand hover:underline">
                  Create account
                </Link>
              </div>
            </form>
          )}

          {step === "otp" && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                if (otp.length !== 6) {
                  toast.error("Enter the 6-digit code");
                  return;
                }
                toast.success("Code verified — set your new password");
                setStep("done");
              }}
              className="space-y-5"
            >
              <div className="rounded-sm border border-default bg-subtle p-4 text-sm text-text-secondary">
                Code sent to <span className="font-semibold text-text-primary">+237 {phone}</span>.
                It expires in 5 minutes.
              </div>
              <GrabField label="6-digit code" required>
                <GrabInput
                  inputMode="numeric"
                  maxLength={6}
                  pattern="[0-9]{6}"
                  placeholder="••••••"
                  value={otp}
                  onChange={(e) => setOtp(e.target.value.replace(/\D/g, ""))}
                  required
                />
              </GrabField>
              <GrabButton type="submit" size="lg" block>
                Verify code
              </GrabButton>
              <button
                type="button"
                onClick={() => setStep("request")}
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-text-secondary hover:text-text-brand"
              >
                <ArrowLeft className="h-3.5 w-3.5" />
                Use a different number
              </button>
            </form>
          )}

          <div className="mt-8 flex items-start gap-3 rounded-sm border border-default bg-subtle p-4">
            <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-text-brand" />
            <p className="text-xs leading-relaxed text-text-secondary">
              GrabIT will never ask for your password or OTP by phone or chat. If someone does,{" "}
              <Link to="/contact" className="font-semibold text-text-brand hover:underline">
                report it
              </Link>{" "}
              immediately.
            </p>
          </div>
        </>
      )}
    </GrabAuthShell>
  );
}

function DoneState({ mode, target }: { mode: "email" | "phone"; target: string }) {
  return (
    <div className="text-center">
      <div className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-default bg-subtle text-text-brand">
        <CheckCircle2 className="h-6 w-6" />
      </div>
      <h2 className="mt-5 text-xl font-bold text-text-primary">
        {mode === "email" ? "Check your inbox" : "You're all set"}
      </h2>
      <p className="mt-2 text-sm text-text-secondary">
        {mode === "email" ? (
          <>
            We sent a reset link to{" "}
            <span className="font-semibold text-text-primary">{target || "your email"}</span>. The
            link is valid for 30 minutes.
          </>
        ) : (
          <>Your phone is verified. You can now sign in with a new password.</>
        )}
      </p>
      <div className="mt-6 flex flex-col gap-2 sm:flex-row sm:justify-center">
        <Link to="/login">
          <GrabButton size="lg">Back to sign in</GrabButton>
        </Link>
        <Link to="/contact">
          <GrabButton size="lg" variant="secondary">
            Need help?
          </GrabButton>
        </Link>
      </div>
    </div>
  );
}
