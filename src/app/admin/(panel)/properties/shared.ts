import { AREA_UNITS, AVAILABILITY, FURNISHING, PROPERTY_TYPES, PUBLISH_STATUS, TRANSACTION_TYPES } from "@/lib/constants";
import { LOCALITIES } from "@/content/localities";
import { REGIONS } from "@/content/regions";
import { VERIFICATION_ITEMS } from "@/lib/admin/properties";

const opts = <T extends { value: string; label: string }>(list: readonly T[]) => list.map((o) => ({ value: o.value, label: o.label }));

export function propertyFormProps() {
  return {
    localityGroups: REGIONS.map((r) => ({
      label: r.name,
      options: LOCALITIES.filter((l) => l.region === r.slug).map((l) => ({ value: l.slug, label: l.name })),
    })),
    options: {
      transaction: opts(TRANSACTION_TYPES),
      type: opts(PROPERTY_TYPES),
      areaUnit: opts(AREA_UNITS),
      furnishing: opts(FURNISHING),
      availability: opts(AVAILABILITY),
      publish: opts(PUBLISH_STATUS),
    },
    verificationItems: VERIFICATION_ITEMS.map((v) => ({ key: v.key, label: v.label, required: v.required })),
  };
}
