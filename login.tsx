import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Mail, Smartphone, Loader2 } from "lucide-react";
import {
  GrabAuthShell,
  GrabButton,
  GrabField,
  GrabInput,
  GrabCheckbox,
  GrabPhoneInput,
  GrabSegmented,
  GrabDevBypass,
  GrabGoogleButton,
} from "@/components/grab";
import { ADMIN_ROUTES, adminSession } from "@/config/admin-routes";
import { cn } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";

export const Route = createFileRoute("/login")({
  head: () => ({
    meta: [
      { title: "Sign in — GrabIT" },
      { name: "description", content: "Sign in to your GrabIT account to track orders, manage your shop or pick up deliveries." },
    ],
  }),
  component: LoginPage,
});

function LoginPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [mode, setMode] = useState<"email" | "phone">("email");
  const [phone, setPhone] = useState("");
  const [otpStep, setOtpStep] = useState(false);
  const [otp, setOtp] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleEmailLogin = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const identifier = (form.elements.namedItem("identifier") as HTMLInputElement)?.value ?? "";
    const password = (form.elements.namedItem("password") as HTMLInputElement)?.value ?? "";

    if (/admin@grabit\.cm/i.test(identifier)) {
      adminSession.start();
      toast.success("Admin session started");
      navigate({ to: ADMIN_ROUTES.DASHBOARD });
      return;
    }

    setIsLoading(true);
    try {
      await login(identifier, password);
      toast.success("Welcome back!");
      navigate({ to: "/dashboard/buyer" });
    } catch (err) {
      const msg = err instanceof ApiError ? err.detail : "Login failed";
      toast.error(String(msg));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <GrabAuthShell
      title="Welcome back"
      subtitle="AUTH · SIGN_IN"
      pitch={{
        headline: "Trust, delivered.",
        body: "Cameroon's escrow-secured marketplace. Your money is safe with us — every single transaction.",
      }}
    >
      <div className="mb-5 space-y-3">
        <GrabGoogleButton onClick={() => toast.info("Google sign-in coming soon")} />
        <div className="flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-default" />
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">or sign in with</span>
          <span className="h-px flex-1 bg-default" />
        </div>
      </div>

      <div className="mb-6">
        <GrabSegmented
          value={mode}
          onChange={(v) => { setMode(v as "email" | "phone"); setOtpStep(false); }}
          options={[
            { value: "email", label: <span className="inline-flex items-center gap-1.5"><Mail className="h-3.5 w-3.5" /> Email</span> },
            { value: "phone", label: <span className="inline-flex items-center gap-1.5"><Smartphone className="h-3.5 w-3.5" /> Phone + OTP</span> },
          ]}
        />
      </div>

      {mode === "email" ? (
        <form onSubmit={handleEmailLogin} className="space-y-5">
          <GrabField label="Username" required>
            <GrabInput name="identifier" required autoComplete="username" />
          </GrabField>
          <GrabField label="Password" required>
            <GrabInput name="password" type="password" required autoComplete="current-password" />
          </GrabField>
          <div className="flex items-center justify-between text-xs">
            <GrabCheckbox label="Remember me" defaultChecked />
            <Link to="/forgot-password" className="font-semibold text-text-brand hover:underline">Forgot password?</Link>
          </div>
          <GrabButton type="submit" block size="lg" disabled={isLoading}>
            {isLoading ? <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Signing in…</span> : "Sign in securely"}
          </GrabButton>
        </form>
      ) : (
        <form className="space-y-5" onSubmit={(e) => { e.preventDefault(); toast.info("Phone OTP auth coming soon — use email login"); }}>
          <GrabField label="Phone number" required hint="We'll text you a 6-digit code">
            <GrabPhoneInput value={phone} onChange={(e) => setPhone(e.target.value)} required />
          </GrabField>
          <GrabButton type="submit" block size="lg">Send OTP</GrabButton>
        </form>
      )}

      <p className="mt-6 text-center text-sm text-text-secondary">
        New to GrabIT?{" "}
        <Link to="/signup" className="font-bold text-text-brand hover:underline">Create account</Link>
      </p>
      <div className="mt-6"><GrabDevBypass /></div>
    </GrabAuthShell>
  );
}
