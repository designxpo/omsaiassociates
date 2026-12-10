import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth/session";
import { integrationEvents } from "@/lib/admin/leads";
import { tacoConfig } from "@/lib/integrations/taco";
import { getSettings } from "@/lib/settings";
import { storageMode } from "@/lib/storage";
import { SITE_URL } from "@/content/site";
import { formatDate } from "@/lib/format";
import { Badge, Card, Notice, PageHeader, inputClass, adminButton } from "@/components/admin/ui";
import { SubmitButton } from "@/components/admin/SubmitButton";
import { retryTacoAction } from "../leads/actions";

export const metadata: Metadata = { title: "Integrations" };
type SP = Promise<Record<string, string | string[] | undefined>>;

function Status({ ok, label }: { ok: boolean; label?: string }) {
  return <Badge tone={ok ? "green" : "neutral"}>{ok ? "✓ " : "○ "}{label ?? (ok ? "Configured" : "Not set")}</Badge>;
}

function Row({ k, ok, hint }: { k: string; ok: boolean; hint?: string }) {
  return (
    <li className="flex items-start justify-between gap-3 py-2.5">
      <span>
        <span className="text-sm text-charcoal">{k}</span>
        {hint && <span className="block text-xs text-muted">{hint}</span>}
      </span>
      <Status ok={ok} />
    </li>
  );
}

export default async function IntegrationsPage({ searchParams }: { searchParams: SP }) {
  await requireUser("integrations:view");
  const sp = await searchParams;
  const status = typeof sp.status === "string" && ["success", "failed", "skipped", "pending"].includes(sp.status) ? sp.status : "";
  const provider = typeof sp.provider === "string" && /^[a-z_]{2,30}$/.test(sp.provider) ? sp.provider : "";
  const [events, settings] = await Promise.all([integrationEvents({ status, provider, limit: 100 }), getSettings()]);
  const t = tacoConfig();
  const inbound = `${SITE_URL}/api/integrations/taco/`;

  return (
    <>
      {sp.retried === "1" && <Notice>Event re-sent successfully.</Notice>}
      {sp.retried === "0" && <Notice tone="red">The retry did not succeed. See the error in the log below.</Notice>}
      <PageHeader title="Integrations" description="Connection status for Taco AI, email alerts, storage and analytics. Secrets are set as server environment variables, never here." />

      <div className="grid gap-6 lg:grid-cols-2">
        <Card title="Taco AI" action={<Status ok={Boolean(t.webhookUrl)} label={t.webhookUrl ? "Sending leads" : "Not connected"} />}>
          <ul className="-my-1 divide-y divide-[#f3efe8]">
            <Row k="Outbound webhook (TACO_AI_WEBHOOK_URL)" ok={Boolean(t.webhookUrl)} hint="Every new website lead is posted here in real time." />
            <Row k="Signing secret (TACO_AI_SIGNING_SECRET)" ok={Boolean(t.signingSecret)} hint="Adds an X-OSA-Signature HMAC header Taco AI can verify." />
            <Row k="API key (TACO_AI_API_KEY)" ok={Boolean(t.apiKey)} hint="Sent as a Bearer token if Taco AI requires one." />
            <Row k="Inbound secret (TACO_AI_INBOUND_SECRET)" ok={Boolean(t.inboundSecret)} hint="Lets Taco AI push leads and status updates into this CRM." />
            <Row k="Website widget (NEXT_PUBLIC_TACO_AI_WIDGET_SRC)" ok={Boolean(t.widgetSrc)} hint="Optional chat/lead widget script on public pages." />
          </ul>
          <div className="mt-4 rounded-xl bg-[#f7f5f0] p-3.5 text-xs">
            <p className="font-medium text-charcoal">Give Taco AI this inbound endpoint</p>
            <input readOnly value={inbound} className={`${inputClass} mt-1.5 !py-1.5 font-mono text-xs`} aria-label="Inbound endpoint" />
            <p className="mt-1.5 text-muted">
              Health check: GET the same URL. Payload contracts are in <code>docs/TACO-AI-INTEGRATION.md</code>.
            </p>
          </div>
        </Card>

        <Card title="Notifications, storage & analytics">
          <ul className="-my-1 divide-y divide-[#f3efe8]">
            <Row k="Email provider (RESEND_API_KEY + EMAIL_FROM)" ok={Boolean(process.env.RESEND_API_KEY && process.env.EMAIL_FROM)} />
            <Row k="Lead alert recipients" ok={Boolean(settings.notificationEmail)} hint={settings.notificationEmail || "Set in Settings → Operations."} />
            <Row k="Image storage" ok={storageMode() !== "none"} hint={storageMode() === "supabase" ? "Supabase Storage" : storageMode() === "local" ? "Local disk (development)" : "Set SUPABASE_URL, SUPABASE_SERVICE_ROLE_KEY and SUPABASE_STORAGE_BUCKET."} />
            <Row k="Google Analytics 4 (Settings or NEXT_PUBLIC_GA_ID)" ok={Boolean(settings.gaId || process.env.NEXT_PUBLIC_GA_ID)} />
            <Row k="Google Tag Manager (Settings or NEXT_PUBLIC_GTM_ID)" ok={Boolean(settings.gtmId || process.env.NEXT_PUBLIC_GTM_ID)} />
            <Row k="Search Console verification" ok={Boolean(settings.googleVerification || process.env.GOOGLE_SITE_VERIFICATION)} />
            <Row k="Database" ok={Boolean(process.env.DATABASE_URL)} hint={process.env.DATABASE_URL ? "Postgres (DATABASE_URL)" : "Embedded local database — set DATABASE_URL for production."} />
          </ul>
        </Card>
      </div>

      <Card
        className="mt-6"
        title="Event log"
        action={
          <form method="get" className="flex gap-2">
            <select name="provider" defaultValue={provider} className={`${inputClass} !w-auto !py-1.5 text-sm`} aria-label="Provider">
              <option value="">All providers</option>
              <option value="taco_ai">Taco AI</option>
              <option value="email">Email</option>
            </select>
            <select name="status" defaultValue={status} className={`${inputClass} !w-auto !py-1.5 text-sm`} aria-label="Status">
              <option value="">Any status</option>
              <option value="success">Success</option>
              <option value="failed">Failed</option>
              <option value="skipped">Skipped</option>
              <option value="pending">Pending</option>
            </select>
            <button className={adminButton("secondary", "sm")}>Filter</button>
          </form>
        }
        padded={false}
      >
        {events.length === 0 ? (
          <p className="p-8 text-center text-sm text-muted">No events yet.</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[820px] text-left text-sm">
              <thead className="border-b border-[#f0ece4] bg-[#fbfaf7] text-xs text-muted">
                <tr>
                  <th className="px-4 py-2.5 font-medium">When</th>
                  <th className="px-4 py-2.5 font-medium">Event</th>
                  <th className="px-4 py-2.5 font-medium">Lead</th>
                  <th className="px-4 py-2.5 font-medium">Result</th>
                  <th className="px-4 py-2.5 font-medium" />
                </tr>
              </thead>
              <tbody className="divide-y divide-[#f3efe8]">
                {events.map((e) => (
                  <tr key={e.id} className="align-top">
                    <td className="whitespace-nowrap px-4 py-2.5 text-xs text-muted">{formatDate(e.createdAt, true)}</td>
                    <td className="px-4 py-2.5">
                      {e.provider} {e.direction === "inbound" ? "←" : "→"} {e.eventType}
                    </td>
                    <td className="px-4 py-2.5">
                      {e.leadId ? (
                        <Link href={`/admin/leads/${e.leadId}/`} className="text-forest hover:underline">
                          {e.leadReference ?? "lead"}
                        </Link>
                      ) : (
                        "—"
                      )}
                    </td>
                    <td className="px-4 py-2.5">
                      <Badge tone={e.status === "success" ? "green" : e.status === "failed" ? "red" : "neutral"}>{e.status}</Badge>
                      <span className="ml-2 text-xs text-muted">
                        {e.attempts}× {e.responseCode ? `· HTTP ${e.responseCode}` : ""}
                      </span>
                      {e.error && <p className="mt-1 max-w-md break-words text-xs text-[#a3302f]">{e.error}</p>}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      {t.webhookUrl && e.provider === "taco_ai" && e.direction === "outbound" && e.status !== "success" && e.leadId && (
                        <form action={retryTacoAction}>
                          <input type="hidden" name="event_id" value={e.id} />
                          <input type="hidden" name="back" value="/admin/integrations/" />
                          <SubmitButton size="sm" variant="secondary" pendingLabel="Sending…">
                            Retry
                          </SubmitButton>
                        </form>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>
    </>
  );
}
