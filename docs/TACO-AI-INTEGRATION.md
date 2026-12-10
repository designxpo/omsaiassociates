# Taco AI integration

The website talks to Taco AI through a generic, signed webhook connector. It works today with any endpoint that accepts JSON; once Taco AI's API documentation is available, only the mapping in `src/lib/integrations/taco.ts` may need adjusting.

## 1. Website → Taco AI (outbound)

When a lead is created or updated, the website POSTs to `TACO_AI_WEBHOOK_URL` after the lead has been saved.

Headers:

| Header | Value |
| --- | --- |
| `Content-Type` | `application/json` |
| `X-OSA-Event` | `lead.created` or `lead.updated` |
| `X-OSA-Timestamp` | Unix seconds |
| `X-OSA-Signature` | `sha256=` + hex HMAC-SHA256 of `"<timestamp>.<raw body>"` with `TACO_AI_SIGNING_SECRET` (sent when the secret is set) |
| `Authorization` | `Bearer <TACO_AI_API_KEY>` (sent when the key is set) |

Body (abridged):

```json
{
  "event": "lead.created",
  "occurred_at": "2026-12-10T10:00:00.000Z",
  "source": "omsaiassociates-website",
  "lead": {
    "id": "uuid", "reference": "OSA-10001",
    "name": "…", "phone": "+919876543210", "email": null,
    "lead_type": "buyer", "intent": "buy",
    "locality": "Green Park", "locality_slug": "green-park",
    "property_type": "builder-floor",
    "budget_min": 30000000, "budget_max": 60000000, "budget_text": null,
    "configuration": "3 BHK", "timeline": "1-3-months", "requirements": "…",
    "related_property": { "id": "…", "code": "OSA-P1001", "title": "…", "url": "https://…" },
    "score": 82, "priority": "hot", "status": "new",
    "form": "buyer", "source_page": "https://…/buy/",
    "utm": { "source": "google", "medium": "cpc", "campaign": "…", "term": null, "content": null },
    "gclid": null, "consent_at": "…", "created_at": "…",
    "admin_url": "https://…/admin/leads/<id>/"
  }
}
```

Timeout is 8 seconds. Every attempt is logged under **Admin → Integrations**, and failed deliveries can be retried there or from the lead's page. Leads that came *from* Taco AI are not echoed back.

## 2. Taco AI → website (inbound)

`POST /api/integrations/taco/` (note the trailing slash). `GET` on the same URL returns `{ ok, configured }` as a health check.

Authenticate with either:

- `Authorization: Bearer <TACO_AI_INBOUND_SECRET>`, or
- `X-Taco-Timestamp` + `X-Taco-Signature: sha256=<hex HMAC-SHA256 of "<timestamp>.<raw body>">` using the same secret (5-minute window).

Create a lead captured by Taco AI (chat, voice, WhatsApp):

```json
{
  "event": "lead.created",
  "lead": {
    "external_id": "taco-123",
    "name": "…", "phone": "9876543210",
    "intent": "buy", "locality": "Hauz Khas", "property_type": "apartment",
    "budget_text": "₹3–4 Cr", "timeline": "1-3-months",
    "requirements": "…", "conversation_summary": "…", "channel": "whatsapp",
    "score": 70, "consent": true
  }
}
```

Update an existing lead (by our `reference` or your `external_id`):

```json
{ "event": "lead.updated", "lead": { "reference": "OSA-10001", "status": "contacted", "score": 75, "note": "Asked for weekend visit" } }
```

## 3. Widget

Set `NEXT_PUBLIC_TACO_AI_WIDGET_SRC` to the HTTPS URL of Taco AI's chat or voice widget script. It loads lazily on public pages only, never in the admin.

## Still needed from Taco AI

1. API documentation: the endpoint, authentication method and the field names Taco AI expects, so the outbound payload can be mapped exactly.
2. Whether Taco AI can call our inbound endpoint, and which signature scheme it uses.
3. The widget embed snippet, and any domain allow-listing on their side.
4. Event names for status changes (for example "call completed" or "visit booked") if Taco AI should update lead status automatically.
