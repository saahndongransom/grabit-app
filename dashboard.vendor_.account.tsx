import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { AccountScreen } from "@/components/dashboard/AccountScreen";
import { VENDOR_NAV_GROUPS, VENDOR_USER } from "@/components/dashboard/vendor-nav";

export const Route = createFileRoute("/dashboard/vendor_/account")({
  head: () => ({ meta: [{ title: "Account — Vendor — GrabIT" }] }),
  component: VendorAccountPage,
});

function VendorAccountPage() {
  return (
    <DashboardShell
      title="Account"
      subtitle="Shop owner profile, password, payouts contact and notification preferences."
      role="Vendor"
      user={VENDOR_USER}
      groups={VENDOR_NAV_GROUPS}
    >
      <AccountScreen
        role="Vendor"
        user={VENDOR_USER}
        defaults={{
          username: "adele_k",
          phone: "+237 6 99 22 33 44",
          city: "Douala",
          bio: "Curated bags & accessories from Cameroonian designers.",
        }}
      />
    </DashboardShell>
  );
}
