import { createFileRoute } from "@tanstack/react-router";
import { DashboardShell } from "@/components/dashboard/DashboardShell";
import { AccountScreen } from "@/components/dashboard/AccountScreen";
import { ADMIN_NAV_GROUPS, ADMIN_USER } from "@/components/dashboard/admin-nav";
import { adminBeforeLoad } from "@/config/admin-routes";

export const Route = createFileRoute("/internal/console-7f3a9b2c4e8d1a6f_/account")({
  head: () => ({
    meta: [
      { title: "Account — Console" },
      { name: "robots", content: "noindex, nofollow, noarchive" },
      { name: "referrer", content: "no-referrer" },
    ],
  }),
  beforeLoad: adminBeforeLoad,
  component: AdminAccountPage,
});

function AdminAccountPage() {
  return (
    <DashboardShell
      title="Account"
      subtitle="Administrator profile, password and security settings."
      role="Administrator"
      user={ADMIN_USER}
      groups={ADMIN_NAV_GROUPS}
    >
      <AccountScreen
        role="Admin"
        user={ADMIN_USER}
        defaults={{
          username: "admin",
          phone: "+237 6 00 00 00 01",
          city: "Douala HQ",
          bio: "Platform administrator · operations & trust.",
        }}
      />
    </DashboardShell>
  );
}
