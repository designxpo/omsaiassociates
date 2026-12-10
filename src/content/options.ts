// Lightweight option lists computed on the server and passed to client components as props
// (keeps the long locality copy out of the browser bundle).
import { PUBLISHED_LOCALITIES } from "./localities";
import { REGIONS } from "./regions";

export interface OptionGroup {
  label: string;
  options: { value: string; label: string }[];
}

export function localityOptionGroups(): OptionGroup[] {
  return REGIONS.map((r) => ({
    label: r.name,
    options: PUBLISHED_LOCALITIES.filter((l) => l.region === r.slug).map((l) => ({ value: l.slug, label: l.name })),
  })).filter((g) => g.options.length > 0);
}

/** Region-level choices for search ("anywhere in South Delhi"). */
export function regionOptions(): { value: string; label: string }[] {
  return REGIONS.map((r) => ({ value: r.slug, label: `All of ${r.name}` }));
}
