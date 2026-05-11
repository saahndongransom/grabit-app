import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Store } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { VENDOR_NAV_GROUPS, VENDOR_USER } from "@/components/dashboard/vendor-nav";
import { useCreateShop } from "@/hooks/use-api";
import { GrabCard, GrabButton } from "@/components/grab";

export const Route = createFileRoute("/dashboard/vendor_/setup")({
  head: () => ({ meta: [{ title: "Create your shop — GrabIT" }] }),
  component: ShopSetupPage,
});

const CITIES = ["Douala", "Yaoundé", "Bamenda", "Bafoussam", "Buea", "Limbe", "Kribi", "Garoua"];
const CATEGORIES = ["Electronics", "Fashion", "Food & Drinks", "Home & Living", "Health & Beauty", "Sports", "Books", "Other"];

function ShopSetupPage() {
  const navigate = useNavigate();
  const { mutate: createShop, isPending } = useCreateShop();

  const [form, setForm] = useState({
    name: "",
    handle: "",
    tagline: "",
    description: "",
    category: "",
    city: "",
    whatsapp: "",
  });

  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const autoHandle = (name: string) =>
    name.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

  const handleSubmit = () => {
    if (!form.name || !form.category || !form.city) {
      alert("Please fill in Name, Category and City.");
      return;
    }
    createShop(
      { ...form, handle: form.handle || autoHandle(form.name) },
      { onSuccess: () => navigate({ to: "/dashboard/vendor/verification" }) }
    );
  };

  return (
    <DashboardShell
      title="Create your shop"
      subtitle="Fill in the details below to open your GrabIT shop."
      role="Vendor"
      user={VENDOR_USER}
      groups={VENDOR_NAV_GROUPS}
    >
      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">
            SHOP · DETAILS
          </span>
          <h2 className="mt-0.5 text-lg font-bold text-text-primary">Basic information</h2>
        </div>
        <div className="space-y-5 p-5">

          {/* Name */}
          <div>
            <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">
              Shop name *
            </label>
            <input
              value={form.name}
              onChange={(e) => { set("name", e.target.value); set("handle", autoHandle(e.target.value)); }}
              placeholder="e.g. SonicHub Cameroun"
              className="h-10 w-full rounded-md border border-default bg-surface px-3 text-sm text-text-primary placeholder:text-text-muted grab-focus"
            />
          </div>

          {/* Handle */}
          <div>
            <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">
              Shop handle (URL slug)
            </label>
            <div className="flex items-center gap-2">
              <span className="text-sm text-text-muted">grabit.cm/shop/</span>
              <input
                value={form.handle}
                onChange={(e) => set("handle", e.target.value)}
                placeholder="sonichub"
                className="h-10 flex-1 rounded-md border border-default bg-surface px-3 text-sm text-text-primary placeholder:text-text-muted grab-focus"
              />
            </div>
          </div>

          {/* Tagline */}
          <div>
            <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">
              Tagline
            </label>
            <input
              value={form.tagline}
              onChange={(e) => set("tagline", e.target.value)}
              placeholder="e.g. Best electronics in Douala"
              className="h-10 w-full rounded-md border border-default bg-surface px-3 text-sm text-text-primary placeholder:text-text-muted grab-focus"
            />
          </div>

          {/* Description */}
          <div>
            <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">
              Description
            </label>
            <textarea
              value={form.description}
              onChange={(e) => set("description", e.target.value)}
              placeholder="Tell buyers what you sell..."
              rows={3}
              className="w-full rounded-md border border-default bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted grab-focus resize-none"
            />
          </div>

          {/* Category + City */}
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">
                Category *
              </label>
              <select
                value={form.category}
                onChange={(e) => set("category", e.target.value)}
                className="h-10 w-full rounded-md border border-default bg-surface px-3 text-sm text-text-primary grab-focus"
              >
                <option value="">Select category…</option>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">
                City *
              </label>
              <select
                value={form.city}
                onChange={(e) => set("city", e.target.value)}
                className="h-10 w-full rounded-md border border-default bg-surface px-3 text-sm text-text-primary grab-focus"
              >
                <option value="">Select city…</option>
                {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>

          {/* WhatsApp */}
          <div>
            <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">
              WhatsApp number
            </label>
            <input
              value={form.whatsapp}
              onChange={(e) => set("whatsapp", e.target.value)}
              placeholder="+237 6XX XXX XXX"
              className="h-10 w-full rounded-md border border-default bg-surface px-3 text-sm text-text-primary placeholder:text-text-muted grab-focus"
            />
          </div>

          <GrabButton onClick={handleSubmit} disabled={isPending} className="w-full">
            <Store /> {isPending ? "Creating shop…" : "Create shop"}
          </GrabButton>
        </div>
      </GrabCard>
    </DashboardShell>
  );
}
