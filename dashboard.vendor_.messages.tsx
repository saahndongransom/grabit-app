import { useState } from "react";
import { createFileRoute } from "@tanstack/react-router";
import { Send, Search, Loader2 } from "lucide-react";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { VENDOR_NAV_GROUPS, VENDOR_USER } from "@/components/dashboard/buyer-nav";
import { useMessages, useSendMessage } from "@/hooks/use-api";
import { GrabCard, GrabBadge } from "@/components/grab";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/dashboard/vendor_/messages")({
  head: () => ({ meta: [{ title: "Messages — Vendor — GrabIT" }] }),
  component: BuyerMessages,
});

function BuyerMessages() {
  const [q, setQ] = useState("");
  const [activeRecipient, setActiveRecipient] = useState<number | null>(null);
  const [draft, setDraft] = useState("");
  const { data, isLoading } = useMessages();
  const { mutate: sendMessage, isPending: isSending } = useSendMessage();

  const messages = data?.results ?? [];

  // Group into threads by the other person
  const threads = messages.reduce<Record<number, typeof messages>>((acc, m) => {
    const key = m.sender; // simplified: group by sender id
    if (!acc[key]) acc[key] = [];
    acc[key].push(m);
    return acc;
  }, {});

  const threadList = Object.entries(threads);
  const activeMessages = activeRecipient ? (threads[activeRecipient] ?? []) : [];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!draft.trim() || activeRecipient === null) return;
    sendMessage({ recipient: activeRecipient, body: draft }, { onSuccess: () => setDraft("") });
  };

  return (
    <DashboardShell
      title="Messages"
      subtitle="Chat with vendors, agents and support."
      role="Vendor"
      user={BUYER_USER}
      groups={BUYER_NAV_GROUPS}
    >
      <GrabCard className="overflow-hidden">
        <div className="grid h-[620px] lg:grid-cols-[280px_1fr]">
          {/* Thread list */}
          <div className="flex flex-col border-b border-default lg:border-b-0 lg:border-r">
            <div className="border-b border-default p-3">
              <div className="relative">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-3.5 w-3.5 -translate-y-1/2 text-text-muted" />
                <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search…"
                  className="h-8 w-full rounded-md border border-default bg-surface pl-8 pr-3 text-xs text-text-primary placeholder:text-text-muted grab-focus" />
              </div>
            </div>
            <div className="flex-1 overflow-y-auto">
              {isLoading ? (
                <div className="flex items-center justify-center p-8 gap-2 text-text-muted"><Loader2 className="h-4 w-4 animate-spin" /></div>
              ) : threadList.length === 0 ? (
                <p className="p-6 text-center text-xs text-text-muted">No messages yet.</p>
              ) : threadList.map(([senderId, msgs]) => {
                const last = msgs[msgs.length - 1];
                const unread = msgs.filter((m) => !m.read).length;
                return (
                  <button key={senderId} type="button" onClick={() => setActiveRecipient(Number(senderId))}
                    className={cn("flex w-full items-start gap-3 p-3 text-left transition-colors hover:bg-subtle",
                      activeRecipient === Number(senderId) && "bg-subtle")}>
                    <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-primary font-mono font-bold text-primary-foreground text-sm">
                      {last.sender_name?.charAt(0) ?? "?"}
                    </span>
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-2">
                        <p className="truncate text-xs font-bold text-text-primary">{last.sender_name}</p>
                        {unread > 0 && <GrabBadge tone="primary">{unread}</GrabBadge>}
                      </div>
                      <p className="mt-0.5 truncate text-xs text-text-muted">{last.body}</p>
                      <p className="mt-0.5 font-mono text-[9px] text-text-muted">{new Date(last.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Conversation */}
          <div className="flex flex-col">
            {activeRecipient === null ? (
              <div className="flex flex-1 items-center justify-center p-8 text-center">
                <p className="text-sm text-text-muted">Select a conversation to start reading.</p>
              </div>
            ) : (
              <>
                <div className="flex-1 overflow-y-auto space-y-3 p-4">
                  {activeMessages.map((m) => (
                    <div key={m.id} className="flex gap-2">
                      <div className="max-w-[70%] rounded-lg bg-subtle px-3 py-2">
                        <p className="text-xs font-bold text-text-brand mb-0.5">{m.sender_name}</p>
                        <p className="text-sm text-text-primary">{m.body}</p>
                        <p className="mt-1 font-mono text-[9px] text-text-muted">{new Date(m.created_at).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}</p>
                      </div>
                    </div>
                  ))}
                </div>
                <form onSubmit={handleSend} className="flex gap-2 border-t border-default p-3">
                  <input value={draft} onChange={(e) => setDraft(e.target.value)} placeholder="Type a message…"
                    className="flex-1 h-9 rounded-md border border-default bg-surface px-3 text-sm text-text-primary placeholder:text-text-muted grab-focus" />
                  <button type="submit" disabled={isSending || !draft.trim()}
                    className="grid h-9 w-9 place-items-center rounded-md bg-primary text-primary-foreground disabled:opacity-50">
                    {isSending ? <Loader2 className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </GrabCard>
    </DashboardShell>
  );
}
