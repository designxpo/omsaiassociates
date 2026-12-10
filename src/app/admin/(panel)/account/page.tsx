import type { Metadata } from "next";
import { requireUser } from "@/lib/auth/session";
import { ROLES, labelOf } from "@/lib/constants";
import { Card, DL, PageHeader } from "@/components/admin/ui";
import { ChangePasswordForm } from "../users/Forms";

export const metadata: Metadata = { title: "My account" };

export default async function AccountPage() {
  const user = await requireUser();
  return (
    <>
      <PageHeader title="My account" />
      <div className="grid max-w-4xl gap-6 md:grid-cols-2">
        <Card title="Profile">
          <DL
            items={[
              { k: "Name", v: user.fullName },
              { k: "Email", v: user.email },
              { k: "Role", v: labelOf(ROLES, user.role) },
            ]}
          />
        </Card>
        <Card title="Change password">
          <ChangePasswordForm />
        </Card>
      </div>
    </>
  );
}
