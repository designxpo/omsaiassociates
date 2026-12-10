import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { can } from "@/lib/auth/permissions";
import { PageHeader } from "@/components/admin/ui";
import { EMPTY_PROPERTY, PropertyForm } from "@/components/admin/PropertyForm";
import { propertyFormProps } from "../shared";

export const metadata: Metadata = { title: "New listing" };

export default async function NewPropertyPage() {
  const user = await requireUser("properties:edit");
  return (
    <>
      <PageHeader
        eyebrow={
          <Link href="/admin/properties/" className="hover:underline">
            ← All listings
          </Link>
        }
        title="New listing"
        description="Save first, then add photos and owner details. Nothing appears on the website until it is published."
      />
      <div className="max-w-4xl">
        <PropertyForm values={EMPTY_PROPERTY} canPublish={can(user.role, "properties:publish")} canPrivate={can(user.role, "properties:private_fields")} {...propertyFormProps()} />
      </div>
    </>
  );
}
