import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { AccountScreen } from "@/components/dashboard/AccountScreen";
import { BUYER_NAV_GROUPS, BUYER_USER } from "@/components/dashboard/buyer-nav";

export const Route = createFileRoute("/dashboard/buyer_/account")({
  head: () => ({ meta: [{ title: "Account — Buyer — GrabIT" }] }),
  component: BuyerAccountPage,
});

function BuyerAccountPage() {
  return (
    <DashboardShell
      title="Account"
      subtitle="Manage your profile, password and notification preferences."
      role="Buyer"
      user={BUYER_USER}
      groups={BUYER_NAV_GROUPS}
    >
      <AccountScreen
        role="Buyer"
        user={BUYER_USER}
        defaults={{ username: "anne_t", phone: "+237 6 70 12 34 56", city: "Douala" }}
      />
    </DashboardShell>
  );
}
