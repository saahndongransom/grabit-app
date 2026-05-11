import { useState, useEffect } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Store, Camera, MapPin, Clock, MessageSquare, FileText, Save, Loader2 } from "lucide-react";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { VENDOR_NAV_GROUPS, VENDOR_USER } from "@/components/dashboard/vendor-nav";
import { useMyShop, useUpdateMyShop } from "@/hooks/use-api";
import { GrabCard, GrabButton, GrabBadge, GrabField, GrabInput } from "@/components/grab";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/vendor_/shop")({
  head: () => ({ meta: [{ title: "My Shop — Vendor — GrabIT" }] }),
  component: ShopSetupPage,
});

const TABS = [
  { id: "identity", label: "Identity", icon: <Store className="h-4 w-4" /> },
  { id: "location", label: "Location", icon: <MapPin className="h-4 w-4" /> },
  { id: "contact", label: "Contact", icon: <MessageSquare className="h-4 w-4" /> },
  { id: "policies", label: "Policies", icon: <FileText className="h-4 w-4" /> },
] as const;
type TabId = (typeof TABS)[number]["id"];

function ShopSetupPage() {
  const [tab, setTab] = useState<TabId>("identity");
  const { data: shop, isLoading } = useMyShop();
  const { mutate: updateShop, isPending: isSaving } = useUpdateMyShop();
  const [form, setForm] = useState<Record<string, string>>({});

  useEffect(() => {
    if (shop) {
      setForm({
        name: shop.name ?? "",
        tagline: shop.tagline ?? "",
        description: shop.description ?? "",
        category: shop.category ?? "",
        city: shop.city ?? "",
        neighbourhood: shop.neighbourhood ?? "",
        whatsapp: shop.whatsapp ?? "",
        email: shop.email ?? "",
        delivery_fee: String(shop.delivery_fee ?? 0),
        free_shipping_threshold: String(shop.free_shipping_threshold ?? 0),
        return_policy: shop.return_policy ?? "",
        processing_time: shop.processing_time ?? "",
      });
    }
  }, [shop]);

  const field = (name: string) => ({
    value: form[name] ?? "",
    onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
      setForm((f) => ({ ...f, [name]: e.target.value })),
  });

  const handleSave = () => {
    updateShop({
      name: form.name, tagline: form.tagline, description: form.description,
      category: form.category, city: form.city, neighbourhood: form.neighbourhood,
      whatsapp: form.whatsapp, email: form.email,
      delivery_fee: Number(form.delivery_fee),
      free_shipping_threshold: Number(form.free_shipping_threshold),
      return_policy: form.return_policy, processing_time: form.processing_time,
    } as any);
  };

  if (isLoading) {
    return (
      <DashboardShell title="My Shop" subtitle="Manage your shop profile." role="Vendor" user={VENDOR_USER} groups={VENDOR_NAV_GROUPS}>
        <div className="flex items-center justify-center p-16 gap-2 text-text-muted"><Loader2 className="h-5 w-5 animate-spin" /> Loading shop…</div>
      </DashboardShell>
    );
  }

  return (
    <DashboardShell
      title="My Shop"
      subtitle={shop ? `@${shop.handle} · ${shop.status}` : "Set up your shop profile."}
      role="Vendor"
      user={VENDOR_USER}
      groups={VENDOR_NAV_GROUPS}
      actions={
        <>
          {shop?.is_verified && <GrabBadge tone="success">✓ Verified</GrabBadge>}
          <GrabButton onClick={handleSave} disabled={isSaving}>
            {isSaving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
            Save changes
          </GrabButton>
        </>
      }
    >
      {/* Tab nav */}
      <div className="flex gap-1 overflow-x-auto pb-1">
        {TABS.map((t) => (
          <button key={t.id} type="button" onClick={() => setTab(t.id)}
            className={cn("inline-flex items-center gap-1.5 h-9 rounded-md px-3 text-sm font-bold whitespace-nowrap transition-colors",
              tab === t.id ? "bg-accent text-accent-foreground" : "text-text-secondary hover:bg-subtle")}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <DashSectionHeader eyebrow={`SHOP · ${tab.toUpperCase()}`} title={TABS.find((t) => t.id === tab)?.label ?? ""} />
        </div>
        <div className="space-y-5 p-5">
          {tab === "identity" && (
            <>
              <GrabField label="Shop name" required><GrabInput {...field("name")} /></GrabField>
              <GrabField label="Tagline"><GrabInput {...field("tagline")} /></GrabField>
              <GrabField label="Category" required><GrabInput {...field("category")} /></GrabField>
              <GrabField label="Description">
                <textarea {...field("description")} rows={4}
                  className="w-full rounded-md border border-default bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted grab-focus resize-none" />
              </GrabField>
            </>
          )}
          {tab === "location" && (
            <>
              <GrabField label="City" required><GrabInput {...field("city")} /></GrabField>
              <GrabField label="Neighbourhood"><GrabInput {...field("neighbourhood")} /></GrabField>
              <GrabField label="Delivery fee (XAF)"><GrabInput type="number" {...field("delivery_fee")} /></GrabField>
              <GrabField label="Free shipping above (XAF)"><GrabInput type="number" {...field("free_shipping_threshold")} /></GrabField>
            </>
          )}
          {tab === "contact" && (
            <>
              <GrabField label="WhatsApp number"><GrabInput {...field("whatsapp")} placeholder="+237 6XX XXX XXX" /></GrabField>
              <GrabField label="Email"><GrabInput type="email" {...field("email")} /></GrabField>
            </>
          )}
          {tab === "policies" && (
            <>
              <GrabField label="Return policy">
                <textarea {...field("return_policy")} rows={3}
                  className="w-full rounded-md border border-default bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted grab-focus resize-none" />
              </GrabField>
              <GrabField label="Processing time" hint='e.g. "1-2 business days"'>
                <GrabInput {...field("processing_time")} />
              </GrabField>
            </>
          )}
        </div>
      </GrabCard>
    </DashboardShell>
  );
}
