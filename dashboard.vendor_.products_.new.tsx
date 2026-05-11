import { useState } from "react";
import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { Package, Upload, X } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { VENDOR_NAV_GROUPS, VENDOR_USER } from "@/components/dashboard/vendor-nav";
import { useCreateProduct } from "@/hooks/use-api";
import { GrabCard, GrabButton } from "@/components/grab";

export const Route = createFileRoute("/dashboard/vendor_/products_/new")({
  head: () => ({ meta: [{ title: "Add product — GrabIT" }] }),
  component: NewProductPage,
});

const CATEGORIES = [
  { label: "Electronics", value: "electronics" },
  { label: "Fashion", value: "fashion" },
  { label: "Home", value: "home" },
  { label: "Food", value: "food" },
  { label: "Sports", value: "sports" },
  { label: "Beauty", value: "beauty" },
];

const CITIES = ["Douala", "Yaoundé", "Bamenda", "Bafoussam", "Buea", "Limbe", "Kribi", "Garoua"];

function NewProductPage() {
  const navigate = useNavigate();
  const { mutate: createProduct, isPending } = useCreateProduct();
  const [preview, setPreview] = useState<string | null>(null);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [form, setForm] = useState({ name: "", description: "", price: "", stock_qty: "", category: "", city: "" });
  const set = (k: string, v: string) => setForm((f) => ({ ...f, [k]: v }));

  const handleImage = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setImageFile(file);
    setPreview(URL.createObjectURL(file));
  };

  const handleSubmit = () => {
    if (!form.name || !form.price || !form.category || !form.city) {
      alert("Please fill in Name, Price, Category and City.");
      return;
    }
    const fd = new FormData();
    fd.append("name", form.name);
    fd.append("description", form.description);
    fd.append("price", form.price);
    fd.append("stock_qty", form.stock_qty || "1");
    fd.append("category", form.category);
    fd.append("city", form.city);
    if (imageFile) fd.append("primary_image", imageFile);
    createProduct(fd, { onSuccess: () => navigate({ to: "/dashboard/vendor/products" }) });
  };

  return (
    <DashboardShell title="Add product" subtitle="Fill in the details to list a new product." role="Vendor" user={VENDOR_USER} groups={VENDOR_NAV_GROUPS}>
      <GrabCard>
        <div className="border-b border-default px-5 py-4">
          <h2 className="text-lg font-bold text-text-primary">Product information</h2>
        </div>
        <div className="space-y-5 p-5">
          <div>
            <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Product image</label>
            {preview ? (
              <div className="relative h-48 w-48">
                <img src={preview} alt="" className="h-48 w-48 rounded-md object-cover border border-default" />
                <button onClick={() => { setPreview(null); setImageFile(null); }}
                  className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-card border border-default text-text-muted hover:text-text-primary">
                  <X className="h-3 w-3" />
                </button>
              </div>
            ) : (
              <label className="flex h-48 w-48 cursor-pointer flex-col items-center justify-center gap-2 rounded-md border-2 border-dashed border-default bg-subtle text-text-muted hover:border-primary transition-colors">
                <Upload className="h-6 w-6" />
                <span className="text-xs">Click to upload</span>
                <input type="file" accept="image/*" className="hidden" onChange={handleImage} />
              </label>
            )}
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Product name *</label>
            <input value={form.name} onChange={(e) => set("name", e.target.value)} placeholder="e.g. Sony WH-1000XM5 Headphones"
              className="h-10 w-full rounded-md border border-default bg-surface px-3 text-sm text-text-primary placeholder:text-text-muted grab-focus" />
          </div>
          <div>
            <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Description</label>
            <textarea value={form.description} onChange={(e) => set("description", e.target.value)} placeholder="Describe the product..." rows={3}
              className="w-full rounded-md border border-default bg-surface px-3 py-2 text-sm text-text-primary placeholder:text-text-muted grab-focus resize-none" />
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Price (XAF) *</label>
              <input type="number" value={form.price} onChange={(e) => set("price", e.target.value)} placeholder="15000" min="0"
                className="h-10 w-full rounded-md border border-default bg-surface px-3 text-sm text-text-primary placeholder:text-text-muted grab-focus" />
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Stock quantity</label>
              <input type="number" value={form.stock_qty} onChange={(e) => set("stock_qty", e.target.value)} placeholder="10" min="1"
                className="h-10 w-full rounded-md border border-default bg-surface px-3 text-sm text-text-primary placeholder:text-text-muted grab-focus" />
            </div>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">Category *</label>
              <select value={form.category} onChange={(e) => set("category", e.target.value)}
                className="h-10 w-full rounded-md border border-default bg-surface px-3 text-sm text-text-primary grab-focus">
                <option value="">Select category…</option>
                {CATEGORIES.map((c) => <option key={c.value} value={c.value}>{c.label}</option>)}
              </select>
            </div>
            <div>
              <label className="mb-1 block font-mono text-[10px] font-bold uppercase tracking-wider text-text-muted">City *</label>
              <select value={form.city} onChange={(e) => set("city", e.target.value)}
                className="h-10 w-full rounded-md border border-default bg-surface px-3 text-sm text-text-primary grab-focus">
                <option value="">Select city…</option>
                {CITIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <div className="flex gap-3 pt-2">
            <GrabButton onClick={handleSubmit} disabled={isPending}>
              <Package /> {isPending ? "Saving…" : "Save product"}
            </GrabButton>
            <GrabButton variant="secondary" onClick={() => navigate({ to: "/dashboard/vendor/products" })}>
              Cancel
            </GrabButton>
          </div>
        </div>
      </GrabCard>
    </DashboardShell>
  );
}
