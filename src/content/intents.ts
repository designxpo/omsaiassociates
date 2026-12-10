import type { IntentConfig } from "@/components/sections/IntentLanding";

export const BUY: IntentConfig = {
  path: "/buy/",
  crumbs: [{ name: "Buy", href: "/buy/" }],
  eyebrow: "Buy property",
  h1: "Buy property in Delhi, Gurugram & Noida",
  lede: "Builder floors, independent houses, apartments and commercial property — shortlisted to your brief and checked before you visit. Many of the options we share are never advertised publicly.",
  lockIntent: "buy",
  howTitle: "From brief to registration, with one consultant",
  how: [
    { title: "Clarify the brief", body: "Locality, budget, size, must-haves and timeline — including the trade-offs worth making." },
    { title: "Verified shortlist", body: "Options from owners and our broker network, with availability and key facts confirmed first." },
    { title: "Visits and honest notes", body: "We plan visits efficiently and tell you what we see — strengths and weaknesses." },
    { title: "Diligence and closing", body: "Document collection for your lawyer's review, negotiation support and coordination through registration." },
  ],
  areaTitle: "Popular places to buy",
  areaSlugs: ["green-park", "hauz-khas", "greater-kailash", "safdarjung-enclave", "panchsheel-park", "defence-colony", "golf-course-road", "noida-expressway"],
  faqs: [
    {
      q: "How do I buy a property through Om Sai Associates?",
      a: "Share your requirement — locality, budget, property type and timeline. A consultant calls to understand the details, shares a verified shortlist, arranges visits and supports you through documentation and registration.",
    },
    {
      q: "Why can't I see all your properties on the website?",
      a: "Many owners prefer their homes to be shared privately with serious buyers rather than advertised. We publish what owners allow and share the rest one-to-one, once we understand your requirement.",
    },
    {
      q: "Which documents should I check before buying a resale property?",
      a: "The title chain, sanctioned plan and completion or occupancy certificate, freehold or lease status, an encumbrance search and no-dues certificates. Our guide on resale documents explains each one, and a property lawyer should review them before you pay a token.",
    },
    {
      q: "Do you help buyers outside South Delhi?",
      a: "Yes. Alongside South Delhi we help buyers in central and West Delhi, Dwarka, Gurugram and Noida.",
    },
  ],
  form: "buyer",
  formTitle: "Tell us what you'd like to buy",
  formLede: "Share your brief once. We'll shortlist verified options — including homes that are not publicly listed — and call you to discuss.",
  related: [
    { href: "/insights/builder-floor-buying-checklist-south-delhi/", label: "Builder floor buying checklist" },
    { href: "/insights/documents-to-check-resale-property-delhi/", label: "Documents to check before buying resale property" },
    { href: "/insights/buying-property-in-gurugram-what-to-check/", label: "Buying property in Gurugram: what to check" },
    { href: "/insights/green-park-vs-hauz-khas/", label: "Green Park vs Hauz Khas" },
  ],
};

export const RENT: IntentConfig = {
  path: "/rent/",
  crumbs: [{ name: "Rent", href: "/rent/" }],
  eyebrow: "Rent a home",
  h1: "Homes for rent in South Delhi, Gurugram & Noida",
  lede: "Builder floors, independent houses and apartments to rent — matched to your budget, size and move-in date, with clear agreements and no surprises.",
  lockIntent: "rent",
  howTitle: "Renting, without the runaround",
  how: [
    { title: "Share budget and move-in date", body: "Plus configuration, furnishing and the areas that work for your commute." },
    { title: "Options that are actually available", body: "We confirm availability, rent and terms with the landlord before sharing anything." },
    { title: "Visits in one trip", body: "We group visits by area so you can compare properly in a single outing." },
    { title: "Agreement and verification", body: "Clear rent agreement terms, tenant police verification and a documented move-in." },
  ],
  areaTitle: "Popular places to rent",
  areaSlugs: ["green-park", "hauz-khas", "malviya-nagar", "saket", "greater-kailash", "vasant-vihar", "dlf-phases", "sohna-road"],
  faqs: [
    {
      q: "What should a rent agreement include?",
      a: "Rent and escalation, security deposit and refund conditions, lock-in and notice periods, maintenance and utility responsibilities, and a list of fittings and furniture provided.",
    },
    {
      q: "Is tenant police verification required in Delhi?",
      a: "Yes. Landlords are required to verify tenants with Delhi Police, which can be done online. We help both sides complete it before move-in.",
    },
    {
      q: "Can you help with corporate leases?",
      a: "Yes. We handle company-leased homes, including the documentation the employer's team requires.",
    },
    {
      q: "Do you also help landlords?",
      a: "Yes — if you own a property you would like to rent out, use the Rent out your property form and a consultant will get in touch.",
    },
  ],
  form: "tenant",
  formTitle: "Tell us what you'd like to rent",
  formLede: "Share your budget, configuration and move-in date. We'll confirm availability with landlords before sending you options.",
  secondaryCta: { href: "/sell-property/?mode=rent-out", label: "Rent out your property" },
  related: [
    { href: "/insights/renting-in-south-delhi-tenant-checklist/", label: "Renting in South Delhi: a tenant's checklist" },
    { href: "/insights/green-park-vs-hauz-khas/", label: "Green Park vs Hauz Khas" },
  ],
};

export const COMMERCIAL: IntentConfig = {
  path: "/commercial/",
  crumbs: [{ name: "Commercial", href: "/commercial/" }],
  eyebrow: "Commercial property",
  h1: "Commercial property in Delhi NCR — offices, shops & showrooms",
  lede: "For businesses and investors buying, renting or leasing commercial space in South Delhi, central Delhi, Gurugram and Noida — compared on the costs and terms that actually matter.",
  presetType: "commercial",
  howTitle: "Commercial space, assessed properly",
  how: [
    { title: "Requirement and use", body: "Size, location, frontage and — first of all — whether your use is legally permitted in the space." },
    { title: "True cost comparison", body: "Rent or price plus maintenance, power backup, parking and fit-out, compared like for like." },
    { title: "Negotiation", body: "Lock-in, escalation, rent-free fit-out period and security deposit, agreed in writing." },
    { title: "Documentation", body: "Coordinated lease or sale documentation with your legal team." },
  ],
  areaTitle: "Commercial districts we cover",
  areaSlugs: ["cyber-city", "south-extension", "greater-kailash", "rajouri-garden", "golf-course-road", "sohna-road", "saket", "noida-expressway"],
  faqs: [
    {
      q: "What should I compare when choosing office space?",
      a: "Carpet versus chargeable area, maintenance charges, power backup, parking ratio, the lock-in period, escalation and the rent-free fit-out period.",
    },
    {
      q: "Can every floor on a market road be used commercially?",
      a: "Not necessarily. Delhi's mixed-use and commercial streets have rules about which floors and activities are permitted, and some conversions involve charges. We check this before you negotiate.",
    },
    {
      q: "Do you help investors buy pre-leased commercial property?",
      a: "We can help you evaluate commercial property with or without an existing tenant, including the lease terms that come with it. We do not promise returns — every opportunity should be assessed on its documents.",
    },
  ],
  form: "commercial",
  formTitle: "Tell us about your space requirement",
  formLede: "Share the size, location and budget you have in mind and we'll come back with options that suit your business.",
  secondaryCta: { href: "/commercial/leasing/", label: "Commercial leasing" },
  related: [{ href: "/insights/choosing-commercial-property-delhi-ncr/", label: "Choosing commercial property in Delhi NCR" }],
};

export const LEASING: IntentConfig = {
  path: "/commercial/leasing/",
  crumbs: [
    { name: "Commercial", href: "/commercial/" },
    { name: "Leasing", href: "/commercial/leasing/" },
  ],
  eyebrow: "Commercial leasing",
  h1: "Commercial leasing for owners and occupiers",
  lede: "Whether you need space for your business or a reliable tenant for your property, we handle the search, the negotiation and the paperwork.",
  lockIntent: "lease",
  presetType: "commercial",
  howTitle: "Leasing done carefully, on both sides",
  how: [
    { title: "For occupiers", body: "A shortlist of spaces that fit your size, budget and permitted use — with true occupancy costs set out." },
    { title: "For owners", body: "Tenants screened for fit and reliability, so your property is let on terms that protect its value." },
    { title: "Terms that hold", body: "Lock-in, escalation, deposit, fit-out period and maintenance responsibilities agreed clearly in writing." },
    { title: "Coordinated paperwork", body: "Lease drafting coordinated with your lawyer, through to signing and handover." },
  ],
  areaTitle: "Where we lease",
  areaSlugs: ["cyber-city", "south-extension", "golf-course-road", "greater-kailash", "rajouri-garden", "vasant-vihar", "sohna-road", "noida-expressway"],
  faqs: [
    {
      q: "What is a typical lock-in period for a commercial lease?",
      a: "Lock-in periods vary by property, tenant and negotiation. Agree the lock-in, exit conditions and escalation clearly in writing before signing.",
    },
    {
      q: "I own an office or shop. Can you find a tenant?",
      a: "Yes. Share the property details using the owner form and we'll discuss the right tenant profile, terms and how to present the space.",
    },
    {
      q: "Do you handle corporate residential leases too?",
      a: "Yes — including homes leased by companies for their staff, in South Delhi, Vasant Vihar and Gurugram.",
    },
  ],
  form: "commercial",
  formTitle: "Looking for commercial space?",
  formLede: "Tell us the size, location and budget. Owners looking for a tenant can use the owner form instead.",
  formDefaults: { intent: "lease" },
  secondaryCta: { href: "/sell-property/?mode=rent-out", label: "Lease out your property" },
  related: [{ href: "/insights/choosing-commercial-property-delhi-ncr/", label: "Choosing commercial property in Delhi NCR" }],
};
