# Running the website from the admin panel

Sign in at `/admin/`. What you can do depends on your role:

| Role | Can do |
|---|---|
| Super Admin | Everything, including team accounts and deleting leads |
| Admin | All leads, listings, owners/brokers, website content, settings |
| Agent | Only the leads assigned to them; edit (not publish) listings |
| Content Editor | Listings and website content; no leads or owner contacts |

## Daily work with leads (mini CRM)

- **Today** — start here. Overdue and due follow-ups, today's site visits, the next 7 days, and new leads nobody has picked up. Use **Done** to log what happened and push the next follow-up (tomorrow, 2 days, a week).
- **Leads** — every enquiry from the website, Taco AI or added by hand. Search by name, phone or reference (OSA-…), filter by status, priority, source, agent or date, and export to CSV.
- **Pipeline** — the same leads as cards by stage (New → Contacted → … → Closed). Drag a card, or use its "Move to" menu. Every move is written to the lead's history.
- **A lead's page**
  - *Update*: change the status, assign an agent, set the next follow-up, and log a call (with its outcome), WhatsApp, email, meeting or note.
  - *Edit details*: correct the name, phone (plus an alternate number), budget, locality and requirement.
  - *Shortlist*: the panel suggests matching available listings (same locality, type and budget). Add them, mark each as shared / interested / not interested, and send the whole shortlist in one WhatsApp message. Only published listings get a link; others go as "details on request" — never an address.
  - *Site visits*: schedule a visit (date, time, listing, note), then mark it completed, cancelled or no-show with feedback. Scheduling and completing a visit move the lead forward automatically.
  - *Closing the lead*: when you set "Closed — won", record the deal value and your commission; for "Closed — lost", pick the reason. The Today page shows deals won this month.

## Listings

**Listings → New listing.** Fill in the details, upload photos, tick the two verification checks and publish.

- Visitors only ever see the **locality** (e.g. "Green Park, Delhi"). The block/project, the exact address, the owner and the commission stay internal.
- Publishing is blocked if the title, description or features contain a phone number, email, link, house/plot/flat number, a door number like "M-24", a block name or a person's name.
- Location data (GPS) is removed from every uploaded photo automatically. Still avoid photos that show the house number, name plate, a car number plate or a street sign.
- Link the owner or broker under **Owners & brokers** on the listing page; their contact details never appear on the website.

## Website content

**Website content** in the menu:

- **Insights articles** — write and publish guides. Use `## Heading` for sections, a blank line between paragraphs and `- ` for bullet points. Fill in the 40–60 word *quick answer*: Google and AI assistants quote it most. Tick the related areas so the article appears on those area pages.
- **Client testimonials** — only real clients, in their words, with their permission. A testimonial cannot be published unless "The client agreed to be quoted" is ticked. The home page shows the section once one is published.
- **Team** — name, role, short bio and photo. Shown on the About page once someone is published.

## Settings

**Settings** holds everything public about the business: phone, WhatsApp, email, address, map link, opening hours, RERA number, founding year, social links, where new-lead alerts are emailed, how often live listings must be re-verified, and the Google Analytics / Tag Manager / Search Console / Bing IDs. Empty fields stay hidden on the website.

## Still needs a developer

- The text of the area guides (South Delhi, Green Park, …), the home page wording and FAQs, and the privacy/terms pages.
- Replacing the website's representative photographs (see `docs/IMAGE-PROMPTS.md`).
- The logo, colours and fonts.
- Server secrets: database, image storage, email sending and the Taco AI connection (see `.env.example`).
