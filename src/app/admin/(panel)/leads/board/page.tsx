import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { boardLeads } from "@/lib/admin/crm";
import { LEAD_STATUSES } from "@/lib/constants";
import { PageHeader, adminButton } from "@/components/admin/ui";
import { LeadBoard } from "@/components/admin/LeadBoard";

export const metadata: Metadata = { title: "Pipeline" };
type SP = Promise<Record<string, string | string[] | undefined>>;

export default async function PipelinePage({ searchParams }: { searchParams: SP }) {
  const user = await requireUser("leads:view_assigned");
  const sp = await searchParams;
  const mine = sp.assigned === "me";
  const cards = await boardLeads(user, { assigned: mine ? "me" : undefined });
  const columns = LEAD_STATUSES.map((s) => ({ value: s.value as string, label: s.label as string }));
  return (
    <>
      <PageHeader
        title="Pipeline"
        description="Every open lead by stage, plus anything closed in the last 30 days. Drag a card to move it — each move is logged on the lead."
        actions={
          <>
            {can(user.role, "leads:view_all") && (
              <Link href={mine ? "/admin/leads/board/" : "/admin/leads/board/?assigned=me"} className={adminButton("secondary")}>
                {mine ? "Everyone's leads" : "Only my leads"}
              </Link>
            )}
            <Link href="/admin/leads/" className={adminButton("secondary")}>
              List view
            </Link>
          </>
        }
      />
      <LeadBoard columns={columns} cards={cards} canEdit={can(user.role, "leads:edit")} />
    </>
  );
}
