import { IconChevronDown } from "@/components/ui/icons";

/**
 * Shows the first paragraph and folds the rest behind a native disclosure. The full text stays in the
 * HTML (readable by search engines and assistive tech) while the page stays visually light.
 */
export function ReadMore({ paragraphs, label = "Read more" }: { paragraphs: readonly string[]; label?: string }) {
  if (!paragraphs.length) return null;
  const [first, ...rest] = paragraphs;
  return (
    <>
      <p>{first}</p>
      {rest.length > 0 && (
        <details className="group">
          <summary className="press inline-flex cursor-pointer list-none items-center gap-2 rounded-full border border-forest/15 bg-white px-4 py-2 text-sm font-medium text-forest hover:border-forest/40 [&::-webkit-details-marker]:hidden">
            <span className="group-open:hidden">{label}</span>
            <span className="hidden group-open:inline">Show less</span>
            <IconChevronDown size={16} className="transition-transform duration-300 group-open:rotate-180" />
          </summary>
          {rest.map((p) => (
            <p key={p.slice(0, 32)}>{p}</p>
          ))}
        </details>
      )}
    </>
  );
}
