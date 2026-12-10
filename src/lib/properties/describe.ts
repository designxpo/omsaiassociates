import { getLocality } from "@/content/localities";
import { getRegion } from "@/content/regions";
import { PROPERTY_TYPES } from "@/lib/constants";
import type { SearchFilters } from "./public";

/** Human description of a search, e.g. "Builder floors for sale in Green Park". */
export function describeSearch(f: SearchFilters): string {
  const type =
    f.type === "commercial"
      ? "Commercial properties"
      : (PROPERTY_TYPES.find((t) => t.value === f.type)?.plural ?? "Properties");
  const verb = f.intent === "buy" ? " for sale" : f.intent === "rent" ? " for rent" : f.intent === "lease" ? " for lease" : "";
  const place = getLocality(f.locality)?.name ?? getRegion(f.locality ?? "")?.name ?? "Delhi NCR";
  return `${type}${verb} in ${place}`;
}

export function hasActiveFilters(f: SearchFilters): boolean {
  return Boolean(f.intent || f.locality || f.type || f.budget || f.bedrooms || f.furnishing || f.q || f.sort || (f.page && f.page !== "1"));
}
