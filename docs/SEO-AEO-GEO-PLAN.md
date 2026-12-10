# Search plan: SEO, AEO and GEO for Delhi NCR

**Goal:** make organic search the main source of qualified leads: buyers, tenants, owners and businesses looking for property in South and central Delhi, West Delhi, Gurugram and Noida.

- **SEO** (search engine optimisation): rank in Google and Bing for local property searches.
- **AEO** (answer engine optimisation): be the answer quoted in featured snippets, "People also ask" and voice results.
- **GEO** (generative engine optimisation): be cited by AI assistants (ChatGPT, Gemini, Perplexity, Copilot, Google AI Overviews) when people ask about property in these areas.

## What is already built

| Area | In place |
| --- | --- |
| Site structure | One page per intent (`/buy/`, `/rent/`, `/commercial/`, `/commercial/leasing/`, `/sell-property/`), 5 region hubs and 30 published locality guides under `/areas/`, 7 long-form guides under `/insights/`, listing pages under `/property/<slug>/` |
| Technical | Server-rendered HTML, canonical URLs with trailing slashes, `sitemap.xml` (static pages, areas, guides, live listings), `robots.txt`, preview deployments blocked from indexing, filtered and paginated search pages set to `noindex, follow`, branded 404s, fast pages (static generation with 5-minute refresh, AVIF/WebP images, lazy third-party scripts) |
| Structured data | `RealEstateAgent` (organisation, area served, contact details once supplied), `WebSite`, `BreadcrumbList`, `FAQPage` on hubs, areas and guides, `RealEstateListing` on listings, `Article` on guides, `AboutPage`, `ContactPage`. No review or rating markup until genuine, attributable reviews exist |
| Answer-first content | Every area and guide opens with a one-paragraph direct answer ("In short"), followed by key takeaways, question-led sections and an FAQ block |
| AI crawlers | `robots.txt` allows GPTBot, OAI-SearchBot, ChatGPT-User, ClaudeBot, Claude-SearchBot, PerplexityBot, DuckAssistBot, Google-Extended, Applebot-Extended, Bingbot and CCBot on public pages; `/llms.txt` summarises the business, areas and key pages for AI agents |
| Measurement | GA4 or GTM events: `lead_form_start`, `lead_form_submit`, `property_owner_submit`, `site_visit_request`, `click_call`, `click_whatsapp`, `property_search`, `property_view`, `filter_apply` (no personal data is sent); mark `lead_form_submit` as the key conversion in GA4; UTM and gclid stored on every lead, so the admin shows which pages and campaigns produce leads |

## Keyword map (examples)

| Page | Primary searches | Supporting searches |
| --- | --- | --- |
| `/areas/green-park/` | property in Green Park, builder floor Green Park | 3 BHK Green Park for sale, flats for rent in Green Park |
| `/areas/hauz-khas/` | property in Hauz Khas | Hauz Khas builder floor, rent in Hauz Khas Enclave |
| `/areas/south-delhi/` | property in South Delhi, builder floors South Delhi | independent house South Delhi, South Delhi real estate consultant |
| `/areas/gurugram/` and Golf Course Road, Dwarka Expressway, Sohna Road guides | apartments in Gurugram, Golf Course Road flats | Dwarka Expressway projects, office space Cyber City |
| `/areas/noida/` and Noida Expressway, Greater Noida West guides | flats on Noida Expressway | Greater Noida West apartments |
| `/buy/` | buy property in Delhi, builder floor for sale South Delhi | property dealer South Delhi |
| `/rent/` | house for rent South Delhi, flat on rent Green Park | furnished flat for rent Delhi |
| `/sell-property/` | sell my property Delhi, list property for rent Delhi | property valuation South Delhi |
| `/commercial/`, `/commercial/leasing/` | office space for rent Delhi, showroom for lease South Delhi | commercial property Gurugram |
| `/insights/…` | builder floor due diligence, documents for resale property Delhi | Green Park vs Hauz Khas, renting checklist South Delhi |

## Next 90 days

### Weeks 1–2: foundations

1. Supply the business details in Admin → Settings (phone, WhatsApp, email, address, hours, RERA number, founding year, social profiles). They flow into the footer, contact page and organisation schema. Until then they are hidden, never invented.
2. Create and verify the **Google Business Profile** at the real office address, category "Real estate consultant". Use the exact same name, address and phone (NAP) everywhere. Add the profile link in Settings.
3. Verify the domain in Google Search Console and Bing Webmaster Tools (`GOOGLE_SITE_VERIFICATION`, `BING_SITE_VERIFICATION`), submit `/sitemap.xml`, and connect GA4.
4. Replace the representative photographs with licensed or commissioned ones where possible (see `docs/IMAGE-PROMPTS.md`).

### Weeks 2–6: inventory and local proof

1. Publish real, verified listings with real photographs. Every listing creates an indexable page and appears in its locality guide. Aim for steady weekly additions in Green Park and Hauz Khas first.
2. Ask satisfied clients for Google reviews (never incentivised). Only once genuine reviews exist, consider showing them on the site, attributed and dated.
3. Build citations in Indian directories with identical NAP: Justdial, Sulekha, IndiaMART (for commercial), MagicBricks / 99acres / Housing.com agent profiles, and the RWA or market association pages where possible.

### Weeks 4–12: content and authority

1. Publish two or three guides a month on questions buyers actually ask (check Search Console queries and "People also ask"): for example stamp duty and circle rates in Delhi, freehold vs leasehold conversion, builder floor roof rights, rental agreements and police verification, Dwarka Expressway readiness. Keep the answer-first format and add an FAQ block.
2. Add locality depth: schools, metro access, markets and parks, typical property types, and what to check, each with a short factual summary AI assistants can quote.
3. Earn local links: local news and blogs, RWA newsletters, partner lawyers and interior designers, and Delhi property forums. Avoid paid link schemes.

## AEO and GEO checklist for every new page

- Open with a 40–60 word direct answer to the page's main question.
- Use question-style subheadings that match real searches.
- State facts plainly with units and place names; avoid hype and claims you cannot verify.
- Add an FAQ section with 3–6 genuine questions; the FAQ schema is generated automatically.
- Link to the relevant area guide, the intent page and the requirement form.
- Keep the page updated, and change `updatedAt` when you do.

## Measuring success

Track monthly in Search Console and the admin dashboard: impressions and clicks for locality searches, leads by source page and by locality, share of hot leads, and calls and WhatsApp clicks from organic traffic. Review the integration log weekly to make sure every lead reached the team and Taco AI.
