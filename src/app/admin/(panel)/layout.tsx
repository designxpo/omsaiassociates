import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { ROLES, labelOf } from "@/lib/constants";
import { AdminNav, type NavItem } from "@/components/admin/AdminNav";

export const dynamic = "force-dynamic";

export default async function PanelLayout({ children }: { children: React.ReactNode }) {
  const user = await requireUser();
  const items: NavItem[] = [];
  if (can(user.role, "dashboard:view")) items.push({ href: "/admin/", label: "Dashboard", icon: "dashboard" });
  if (can(user.role, "leads:view_assigned") || can(user.role, "leads:view_all")) {
    items.push({ href: "/admin/today/", label: "Today", icon: "today" });
    items.push({ href: "/admin/leads/", label: "Leads", icon: "leads" });
    items.push({ href: "/admin/leads/board/", label: "Pipeline", icon: "pipeline" });
  }
  if (can(user.role, "properties:view")) items.push({ href: "/admin/properties/", label: "Listings", icon: "properties" });
  if (can(user.role, "contacts:view")) items.push({ href: "/admin/contacts/", label: "Owners & brokers", icon: "contacts" });
  if (can(user.role, "content:edit")) items.push({ href: "/admin/content/", label: "Website content", icon: "content" });
  if (can(user.role, "integrations:view")) items.push({ href: "/admin/integrations/", label: "Integrations", icon: "integrations" });
  if (can(user.role, "settings:edit")) items.push({ href: "/admin/settings/", label: "Settings", icon: "settings" });
  if (can(user.role, "users:manage")) items.push({ href: "/admin/users/", label: "Team", icon: "users" });
  items.push({ href: "/admin/account/", label: "My account", icon: "account" });

  return (
    <div className="min-h-screen">
      <AdminNav items={items} userName={user.fullName} roleLabel={labelOf(ROLES, user.role)} />
      <div className="lg:pl-64">
        <main className="mx-auto max-w-[1400px] px-4 py-8 md:px-8 md:py-10">{children}</main>
      </div>
    </div>
  );
}
