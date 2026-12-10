/**
 * Meter list: a name, a thin bar and a figure per row (one series, one hue).
 * Bars share one baseline, are capped at 8px, rounded at the data end only, and sit on a lighter
 * step of the same hue. Each row's name and count are text, so the list is its own table view;
 * the title attribute and accessible label give the share on hover and focus.
 */
export function BarList({ items, empty = "No data in this period." }: { items: { label: string; count: number; href?: string }[]; empty?: string }) {
  if (!items.length) return <p className="py-6 text-center text-sm text-muted">{empty}</p>;
  const max = Math.max(...items.map((i) => i.count), 1);
  const total = items.reduce((a, b) => a + b.count, 0);
  return (
    <ul className="space-y-3">
      {items.map((i) => {
        const pct = total ? Math.round((i.count / total) * 100) : 0;
        const width = Math.max((i.count / max) * 100, i.count > 0 ? 2 : 0);
        const inner = (
          <>
            <span className="flex items-baseline justify-between gap-3 text-sm">
              <span className="truncate text-charcoal">{i.label}</span>
              <span className="tabular-nums font-medium text-charcoal">{i.count.toLocaleString("en-IN")}</span>
            </span>
            <span className="mt-1.5 block h-2 w-full rounded-r-[4px] bg-[rgba(22,122,85,0.12)]">
              <span className="block h-2 rounded-r-[4px] bg-[#167A55] transition-[width] duration-700 ease-out" style={{ width: `${width}%` }} />
            </span>
          </>
        );
        const label = `${i.label}: ${i.count} (${pct}% of total)`;
        return (
          <li key={i.label} title={label} aria-label={label}>
            {i.href ? (
              <a href={i.href} className="block rounded-lg p-1 -m-1 transition hover:bg-[#f7f5f0] focus-visible:bg-[#f7f5f0]">
                {inner}
              </a>
            ) : (
              inner
            )}
          </li>
        );
      })}
    </ul>
  );
}
