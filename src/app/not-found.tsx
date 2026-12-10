import { PublicShell } from "@/components/layout/PublicShell";
import { NotFoundContent } from "@/components/layout/NotFoundContent";

/** Unmatched URLs anywhere on the site. Next.js adds noindex to 404 responses automatically. */
export default function NotFound() {
  return (
    <PublicShell>
      <NotFoundContent />
    </PublicShell>
  );
}
