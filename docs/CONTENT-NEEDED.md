# Content and details needed before launch

The site never invents business facts. Anything below that is not supplied stays hidden. Most items are entered in **Admin → Settings** and appear across the site immediately.

## Business details (Admin → Settings)

- [ ] Office phone number and WhatsApp number
- [ ] Email address for enquiries
- [ ] Office address, locality and PIN code, plus a Google Maps link
- [ ] Office hours
- [ ] RERA registration number (Haryana RERA is required for Gurugram dealings; Delhi and UP numbers if applicable)
- [ ] Year founded (shown only if supplied)
- [ ] Social profiles and the Google Business Profile link
- [ ] Email address(es) that should receive new-lead notifications

## Brand

- [ ] **Vector logo** (SVG or PDF). The current logo files are raster concepts, fine on screen but not for print or large signage.

## Photography

- [ ] Real photographs for each listing (uploaded per listing in Admin → Listings).
- [ ] Optionally, commissioned or licensed photographs to replace the representative images. See `docs/IMAGE-PROMPTS.md`.
- [ ] Team photos, only if you want a team section. None is shown today.

## Proof and credentials (optional; shown only when real)

- [ ] Team members' names and roles, with consent
- [ ] Genuine client reviews (for example from Google), attributed and dated
- [ ] Memberships, awards or registrations, with evidence

## Legal: please review

- [ ] **Privacy policy** and **terms** (`src/content/legal.ts`) were drafted with India's Digital Personal Data Protection Act, 2023 in mind, but they are not legal advice. Have a lawyer review both before launch, including the clause on representative imagery and the grievance contact.
- [ ] Confirm your fee and commission terms, so the FAQs describe them accurately.

## Taco AI

- [ ] API documentation, credentials and widget snippet. See `docs/TACO-AI-INTEGRATION.md`.

## Accounts and keys (environment variables)

- [ ] Supabase project (database and storage)
- [ ] Resend account with a verified sending domain
- [ ] Google Analytics 4 or Tag Manager ID
- [ ] Google Search Console and Bing Webmaster verification codes
- [ ] Production domain
