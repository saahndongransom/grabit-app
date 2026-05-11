import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { AccountScreen } from "@/components/dashboard/AccountScreen";
import { AGENT_NAV_GROUPS, AGENT_USER } from "@/components/dashboard/agent-nav";

export const Route = createFileRoute("/dashboard/agent_/account")({
  head: () => ({ meta: [{ title: "Account — Agent — GrabIT" }] }),
  component: AgentAccountPage,
});

function AgentAccountPage() {
  return (
    <DashboardShell
      title="Account"
      subtitle="Your delivery profile, password and contact preferences."
      role="Delivery agent"
      user={AGENT_USER}
      groups={AGENT_NAV_GROUPS}
    >
      <AccountScreen
        role="Agent"
        user={AGENT_USER}
        defaults={{
          username: "eric_n",
          phone: "+237 6 55 66 77 88",
          city: "Douala North",
          bio: "Two-wheel courier · 4.9★ over 1,200 deliveries.",
        }}
      />
    </DashboardShell>
  );
}
