import { useState } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { Bell, Package, Truck, TrendingDown, Store, ShieldAlert, Settings, Check, Loader2 } from "lucide-react";
import { PublicLayout } from "@/components/layout/PublicLayout";
import { useNotifications, useMarkNotificationRead } from "@/hooks/use-api";
import type { ApiNotification } from "@/lib/services";
import { GrabButton, GrabCard, GrabBadge } from "@/components/grab";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/notifications")({
  head: () => ({ meta: [{ title: "Notifications — GrabIT" }, { name: "robots", content: "noindex" }] }),
  component: NotificationsPage,
});

const TABS = [
  { id: "all", label: "All" }, { id: "order", label: "Orders" }, { id: "delivery", label: "Delivery" },
  { id: "shop", label: "Shops" }, { id: "price", label: "Price" }, { id: "system", label: "System" },
] as const;

const ICON: Record<ApiNotification["type"], typeof Bell> = {
  order: Package, delivery: Truck, price: TrendingDown, shop: Store, dispute: ShieldAlert, system: Settings,
};
const TONE: Record<ApiNotification["type"], string> = {
  order: "text-text-brand bg-[var(--color-accent)]",
  delivery: "text-[var(--color-info)] bg-[var(--color-info-bg)]",
  price: "text-[var(--color-success)] bg-[var(--color-success-bg)]",
  shop: "text-text-brand bg-[var(--color-accent)]",
  dispute: "text-[var(--color-warning)] bg-[var(--color-warning-bg)]",
  system: "text-text-secondary bg-subtle",
};

function NotificationsPage() {
  const [tab, setTab] = useState<(typeof TABS)[number]["id"]>("all");
  const { data, isLoading, isError } = useNotifications();
  const { mutate: markRead } = useMarkNotificationRead();

  const items = data?.results ?? [];
  const filtered = tab === "all" ? items : items.filter((n) => n.type === tab);
  const unread = items.filter((n) => !n.read).length;

  return (
    <PublicLayout>
      <section className="border-b border-default bg-subtle">
        <div className="container-page py-10">
          <span className="font-mono text-[10px] font-bold uppercase tracking-[0.18em] text-text-muted">INBOX · NOTIFICATIONS</span>
          <div className="mt-2 flex items-center gap-3">
            <h1 className="text-4xl font-extrabold tracking-tight text-text-primary">Notifications</h1>
            {unread > 0 && <GrabBadge tone="danger">{unread} new</GrabBadge>}
          </div>
        </div>
      </section>

      <section className="container-page py-8">
        <div className="mb-6 flex items-center justify-between gap-4">
          <nav className="flex gap-1">
            {TABS.map((t) => (
              <button key={t.id} type="button" onClick={() => setTab(t.id)}
                className={cn("h-8 rounded-md px-3 text-xs font-bold transition-colors", tab === t.id ? "bg-accent text-accent-foreground" : "text-text-secondary hover:bg-subtle")}>
                {t.label}
              </button>
            ))}
          </nav>
        </div>

        {isLoading ? (
          <div className="flex items-center justify-center p-16 gap-2 text-text-muted"><Loader2 className="h-5 w-5 animate-spin" /> Loading…</div>
        ) : isError ? (
          <GrabCard><div className="p-12 text-center"><p className="text-sm text-text-muted">Sign in to view notifications.</p></div></GrabCard>
        ) : filtered.length === 0 ? (
          <GrabCard className="border-dashed"><div className="p-16 text-center"><Bell className="mx-auto mb-3 h-8 w-8 text-text-muted" /><p className="font-bold text-text-primary">All caught up</p><p className="mt-1 text-sm text-text-secondary">No notifications in this category.</p></div></GrabCard>
        ) : (
          <GrabCard>
            <div className="divide-y divide-default">
              {filtered.map((n) => {
                const Icon = ICON[n.type] ?? Bell;
                return (
                  <div key={n.id} className={cn("flex items-start gap-4 p-4 transition-colors", !n.read && "bg-subtle")}>
                    <span className={cn("mt-0.5 grid h-9 w-9 shrink-0 place-items-center rounded-full text-sm", TONE[n.type])}>
                      <Icon className="h-4 w-4" />
                    </span>
                    <div className="min-w-0 flex-1">
                      <p className={cn("text-sm font-bold text-text-primary", !n.read && "font-extrabold")}>{n.title}</p>
                      <p className="mt-0.5 text-sm text-text-secondary">{n.body}</p>
                      <p className="mt-1 font-mono text-[10px] uppercase tracking-wider text-text-muted">{new Date(n.created_at).toLocaleString()}</p>
                    </div>
                    {!n.read && (
                      <button type="button" onClick={() => markRead(n.id)} className="shrink-0 grid h-8 w-8 place-items-center rounded-md border border-default bg-surface text-text-muted hover:text-text-primary" aria-label="Mark as read">
                        <Check className="h-3.5 w-3.5" />
                      </button>
                    )}
                    {n.href && <Link to={n.href} className="shrink-0 text-xs font-bold text-text-brand hover:underline">View</Link>}
                  </div>
                );
              })}
            </div>
          </GrabCard>
        )}
      </section>
    </PublicLayout>
  );
}
