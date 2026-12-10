import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { PROPERTY_TYPES, AREA_UNITS, FURNISHING, AVAILABILITY } from "@/lib/constants";
import { LOCALITIES } from "@/content/localities";
import { Card, PageHeader } from "@/components/admin/ui";
import { ImportForm } from "./ImportForm";

export const metadata: Metadata = { title: "Import listings" };

export default async function ImportPage() {
  await requireUser("properties:import");
  const codes = (list: readonly { value: string }[]) => list.map((x) => x.value).join(", ");
  return (
    <>
      <PageHeader
        eyebrow={
          <Link href="/admin/properties/" className="hover:underline">
            ← All listings
          </Link>
        }
        title="Import listings from CSV"
        description="Check the file first: every row is validated and nothing is saved until you confirm. Imported listings are drafts."
      />
      <div className="grid gap-6 xl:grid-cols-[minmax(0,1fr)_380px]">
        <Card>
          <ImportForm />
        </Card>
        <Card title="Allowed values">
          <dl className="space-y-3 text-xs">
            <div>
              <dt className="font-medium text-charcoal">transaction_type</dt>
              <dd className="text-muted">sale, rent, lease</dd>
            </div>
            <div>
              <dt className="font-medium text-charcoal">property_type</dt>
              <dd className="text-muted">{codes(PROPERTY_TYPES)}</dd>
            </div>
            <div>
              <dt className="font-medium text-charcoal">locality_slug</dt>
              <dd className="text-muted">{LOCALITIES.map((l) => l.slug).join(", ")}</dd>
            </div>
            <div>
              <dt className="font-medium text-charcoal">area_unit</dt>
              <dd className="text-muted">{codes(AREA_UNITS)}</dd>
            </div>
            <div>
              <dt className="font-medium text-charcoal">furnishing</dt>
              <dd className="text-muted">{codes(FURNISHING)}</dd>
            </div>
            <div>
              <dt className="font-medium text-charcoal">availability_status</dt>
              <dd className="text-muted">{codes(AVAILABILITY)}</dd>
            </div>
            <div>
              <dt className="font-medium text-charcoal">features</dt>
              <dd className="text-muted">Separate with a vertical bar: Lift|Power backup</dd>
            </div>
            <div>
              <dt className="font-medium text-charcoal">price_amount</dt>
              <dd className="text-muted">Rupees, digits only. For rentals, the monthly rent.</dd>
            </div>
          </dl>
        </Card>
      </div>
    </>
  );
}
