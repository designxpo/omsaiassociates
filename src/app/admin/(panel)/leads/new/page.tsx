import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { assignableStaff } from "@/lib/admin/leads";
import { LEAD_SOURCES, LEAD_TYPES, PROPERTY_TYPES, TIMELINES } from "@/lib/constants";
import { LOCALITIES } from "@/content/localities";
import { REGIONS } from "@/content/regions";
import { Card, PageHeader } from "@/components/admin/ui";
import { ManualLeadForm } from "./ManualLeadForm";

export const metadata: Metadata = { title: "Add a lead" };

export default async function NewLeadPage() {
  const user = await requireUser("leads:edit");
  const canAssign = can(user.role, "leads:assign");
  const staff = canAssign ? await assignableStaff() : [];
  const groups = REGIONS.map((r) => ({
    label: r.name,
    options: LOCALITIES.filter((l) => l.region === r.slug).map((l) => ({ value: l.slug, label: l.name })),
  }));
  return (
    <>
      <PageHeader
        eyebrow={
          <Link href="/admin/leads/" className="hover:underline">
            ← All leads
          </Link>
        }
        title="Add a lead"
        description="For enquiries that came by phone, WhatsApp, walk-in or referral. The lead is scored and logged like a website lead."
      />
      <Card className="max-w-4xl">
        <ManualLeadForm
          leadTypes={LEAD_TYPES.map((t) => ({ value: t.value, label: t.label }))}
          sources={LEAD_SOURCES.filter((s) => s.value !== "website").map((s) => ({ value: s.value, label: s.label }))}
          timelines={TIMELINES.map((t) => ({ value: t.value, label: t.label }))}
          propertyTypes={PROPERTY_TYPES.map((t) => ({ value: t.value, label: t.label }))}
          localityGroups={groups}
          staff={staff.map((s) => ({ value: s.id, label: s.name }))}
          canAssign={canAssign}
        />
      </Card>
    </>
  );
}
