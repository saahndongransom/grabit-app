import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Plus, MapPin, Star, Loader2, Trash2 } from "lucide-react";
import { DashboardShell, DashSectionHeader } from "@/components/dashboard/DashboardShell";
import { BUYER_NAV_GROUPS, BUYER_USER } from "@/components/dashboard/buyer-nav";
import { useAddresses, useCreateAddress, useDeleteAddress } from "@/hooks/use-api";
import { GrabCard, GrabButton, GrabBadge, GrabField, GrabInput } from "@/components/grab";

export const Route = createFileRoute("/dashboard/buyer_/addresses")({
  head: () => ({ meta: [{ title: "Addresses — GrabIT" }] }),
  component: BuyerAddresses,
});

function BuyerAddresses() {
  const [adding, setAdding] = useState(false);
  const { data: addresses, isLoading } = useAddresses();
  const { mutate: createAddress, isPending: isCreating } = useCreateAddress();
  const { mutate: deleteAddress } = useDeleteAddress();

  const handleAdd = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = e.currentTarget;
    const get = (name: string) => (form.elements.namedItem(name) as HTMLInputElement)?.value ?? "";
    createAddress(
      { label: get("label"), line: get("line"), city: get("city"), is_primary: false },
      { onSuccess: () => setAdding(false) }
    );
  };

  return (
    <DashboardShell
      title="Delivery addresses"
      subtitle="Manage where your orders get delivered."
      role="Buyer"
      user={BUYER_USER}
      groups={BUYER_NAV_GROUPS}
      actions={<GrabButton onClick={() => setAdding(true)}><Plus /> Add address</GrabButton>}
    >
      {adding && (
        <GrabCard>
          <div className="border-b border-default px-5 py-4">
            <DashSectionHeader eyebrow="NEW ADDRESS" title="Add delivery address" />
          </div>
          <form onSubmit={handleAdd} className="space-y-4 p-5">
            <GrabField label="Label" hint='e.g. "Home" or "Office"' required>
              <GrabInput name="label" required />
            </GrabField>
            <GrabField label="Street address" required>
              <GrabInput name="line" required />
            </GrabField>
            <GrabField label="City" required>
              <GrabInput name="city" required />
            </GrabField>
            <div className="flex gap-3">
              <GrabButton type="submit" disabled={isCreating}>
                {isCreating ? <Loader2 className="h-4 w-4 animate-spin" /> : "Save address"}
              </GrabButton>
              <GrabButton type="button" variant="secondary" onClick={() => setAdding(false)}>Cancel</GrabButton>
            </div>
          </form>
        </GrabCard>
      )}

      {isLoading ? (
        <div className="flex items-center justify-center p-16 gap-2 text-text-muted"><Loader2 className="h-5 w-5 animate-spin" /> Loading addresses…</div>
      ) : (
        <div className="grid gap-4 lg:grid-cols-2">
          {(addresses ?? []).map((a) => (
            <GrabCard key={a.id}>
              <div className="flex items-start justify-between gap-3 p-5">
                <div className="flex items-start gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-sm border border-default bg-subtle text-text-secondary">
                    <MapPin className="h-4 w-4" />
                  </span>
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-base font-bold text-text-primary">{a.label}</h3>
                      {a.is_primary && <GrabBadge tone="primary">Primary</GrabBadge>}
                    </div>
                    <p className="mt-1 text-sm text-text-secondary">{a.line}</p>
                    <p className="mt-0.5 font-mono text-[10px] uppercase tracking-wider text-text-muted">{a.city}</p>
                  </div>
                </div>
                <button onClick={() => deleteAddress(a.id)} aria-label="Delete address"
                  className="grid h-8 w-8 place-items-center rounded-md border border-default text-text-muted hover:text-[var(--color-error)]">
                  <Trash2 className="h-3.5 w-3.5" />
                </button>
              </div>
            </GrabCard>
          ))}
          {(addresses ?? []).length === 0 && !isLoading && (
            <GrabCard className="col-span-2 border-dashed">
              <div className="p-12 text-center">
                <p className="text-sm font-bold text-text-primary">No addresses saved yet.</p>
                <p className="mt-1 text-xs text-text-secondary">Add a delivery address to speed up checkout.</p>
              </div>
            </GrabCard>
          )}
        </div>
      )}
    </DashboardShell>
  );
}
