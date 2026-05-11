import { useState } from "react";
import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { toast } from "sonner";
import { Loader2 } from "lucide-react";
import {
  GrabAuthShell,
  GrabButton,
  GrabField,
  GrabInput,
  GrabPhoneInput,
  GrabDevBypass,
  GrabGoogleButton,
} from "@/components/grab";
import { useAuth } from "@/context/AuthContext";
import { ApiError } from "@/lib/api";

export const Route = createFileRoute("/signup")({
  head: () => ({
    meta: [
      { title: "Create account — GrabIT" },
      { name: "description", content: "Join GrabIT to buy, sell or deliver across Cameroon." },
    ],
  }),
  component: SignupPage,
});

function SignupPage() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [phone, setPhone] = useState("");

  const handleSubmit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const get = (name: string) => (form.elements.namedItem(name) as HTMLInputElement)?.value ?? "";

    const full = get("fullname").trim();
    const parts = full.split(" ");
    const firstName = parts[0] ?? "";
    const lastName = parts.slice(1).join(" ");
    const username = get("email").split("@")[0].replace(/[^a-zA-Z0-9]/g, "") + Math.floor(Math.random() * 100);

    setIsLoading(true);
    try {
      await register({
        username,
        email: get("email"),
        password: get("password"),
        phone,
        city: get("city"),
        role: "buyer",
      });
      toast.success("Account created — welcome to GrabIT!");
      navigate({ to: "/dashboard/buyer" });
    } catch (err) {
      const msg = err instanceof ApiError ? err.detail : "Registration failed";
      toast.error(String(msg));
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <GrabAuthShell
      title="Create your account"
      subtitle="AUTH · NEW_ACCOUNT"
      pitch={{
        headline: "Welcome to commerce that works for you.",
        body: "Buy with confidence, sell with reach, deliver with flexibility. Free to get started.",
      }}
    >
      <div className="mb-5 space-y-3">
        <GrabGoogleButton label="Sign up with Google" onClick={() => toast.info("Google sign-up coming soon")} />
        <div className="flex items-center gap-3" aria-hidden="true">
          <span className="h-px flex-1 bg-default" />
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">or use email</span>
          <span className="h-px flex-1 bg-default" />
        </div>
      </div>

      <form onSubmit={handleSubmit} className="space-y-5">
        <GrabField label="Full name" required>
          <GrabInput name="fullname" required autoComplete="name" />
        </GrabField>
        <GrabField label="Email" required>
          <GrabInput name="email" type="email" required autoComplete="email" />
        </GrabField>
        <GrabField label="Phone number" required hint="We use this for delivery & MoMo.">
          <GrabPhoneInput value={phone} onChange={(e) => setPhone(e.target.value)} required />
        </GrabField>
        <GrabField label="City" required hint="e.g. Douala, Yaoundé, Bamenda">
          <GrabInput name="city" required />
        </GrabField>
        <GrabField label="Password" required hint="8+ characters with a number and symbol.">
          <GrabInput name="password" type="password" required autoComplete="new-password" />
        </GrabField>
        <GrabButton type="submit" block size="lg" disabled={isLoading}>
          {isLoading ? <span className="inline-flex items-center gap-2"><Loader2 className="h-4 w-4 animate-spin" /> Creating account…</span> : "Create account"}
        </GrabButton>
      </form>

      <p className="mt-6 text-center text-sm text-text-secondary">
        Already have an account?{" "}
        <Link to="/login" className="font-bold text-text-brand hover:underline">Sign in</Link>
      </p>
      <div className="mt-6"><GrabDevBypass /></div>
    </GrabAuthShell>
  );
}
