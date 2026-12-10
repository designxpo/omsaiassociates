import type { FAQ } from "./types";

export const BRAND = {
  name: "Om Sai Associates",
  legalName: "Om Sai Associates",
  descriptor: "Real Estate Consultancy",
  tagline: "Exceptional Properties. Trusted Guidance.",
  shortDescription:
    "Om Sai Associates is a consultancy-led real estate firm helping buyers, sellers, tenants, landlords and businesses across Delhi, Gurugram and the NCR.",
  areaServedSummary: "Delhi, Gurugram, Noida and the wider Delhi NCR",
} as const;

export const SITE_URL = (process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000").replace(/\/+$/, "");

export const MAIN_NAV = [
  { href: "/buy/", label: "Buy" },
  { href: "/rent/", label: "Rent" },
  { href: "/sell-property/", label: "Sell" },
  { href: "/commercial/", label: "Commercial" },
  { href: "/areas/", label: "Areas" },
  { href: "/insights/", label: "Insights" },
  { href: "/about-us/", label: "About" },
  { href: "/contact/", label: "Contact" },
] as const;

export const SERVICES = [
  {
    key: "buy",
    title: "Buying",
    href: "/buy/",
    body: "Tell us what you need. We shortlist verified options from owners and our broker network, arrange visits and help you check every document before you commit.",
  },
  {
    key: "sell",
    title: "Selling",
    href: "/sell-property/",
    body: "Realistic pricing against comparable homes, honest presentation, buyers screened before every visit and support through to registration.",
  },
  {
    key: "rent",
    title: "Renting",
    href: "/rent/",
    body: "Homes that match your budget, size and move-in date — with clear agreements, verification and an honest picture of each property.",
  },
  {
    key: "commercial",
    title: "Commercial",
    href: "/commercial/",
    body: "Offices, shops, showrooms and buildings for occupiers and investors, compared on the costs and terms that actually matter.",
  },
  {
    key: "lease",
    title: "Leasing",
    href: "/commercial/leasing/",
    body: "For owners and occupiers: tenant search, negotiation of lock-in, escalation and fit-out terms, and coordinated lease documentation.",
  },
] as const;

export const PROCESS = [
  {
    step: "01",
    title: "Share your brief",
    body: "Locality, budget, size and timeline — by form, call or WhatsApp. Two minutes is enough to start.",
  },
  {
    step: "02",
    title: "Receive a verified shortlist",
    body: "We match your brief against owner listings and our broker network, and confirm availability and key facts before we share anything.",
  },
  {
    step: "03",
    title: "Visit with a consultant",
    body: "Site visits planned around your schedule, with honest notes on each property's strengths and trade-offs.",
  },
  {
    step: "04",
    title: "Close with clarity",
    body: "Support on negotiation, document checks with your lawyer, and coordination through to registration or lease signing.",
  },
] as const;

/** Factual service principles (no unverifiable superiority claims). */
export const PRINCIPLES = [
  {
    title: "Personal, consultancy-led service",
    body: "You deal with a consultant who understands your brief — not a call centre or a listing feed.",
  },
  {
    title: "Curated, verified options",
    body: "We share properties after confirming availability and key facts with the owner, so you spend time only on real options.",
  },
  {
    title: "Locality-focused guidance",
    body: "Block-by-block and project-by-project knowledge across South Delhi, central Delhi, Gurugram and Noida.",
  },
  {
    title: "Residential and commercial",
    body: "Homes, offices, shops and showrooms — for buying, selling, renting and leasing.",
  },
  {
    title: "Owner privacy respected",
    body: "Owners can choose private marketing to qualified buyers only. Exact addresses are shared only with their permission.",
  },
  {
    title: "With you through the visit and beyond",
    body: "From the first enquiry to site visits, negotiation and paperwork coordination.",
  },
] as const;

export const HOME_FAQS: FAQ[] = [
  {
    q: "Which areas does Om Sai Associates cover?",
    a: "We work across Delhi — with particular depth in South Delhi colonies such as Green Park and Hauz Khas — as well as central and West Delhi, Gurugram and Noida.",
  },
  {
    q: "I can't see many listings online. How do I find a property?",
    a: "Many good properties are never advertised publicly; they come through owners and brokers we work with directly. Share your requirement and we will shortlist verified options that match it.",
  },
  {
    q: "What types of property do you deal in?",
    a: "Builder floors, independent houses and bungalows, apartments, penthouses, offices, shops, showrooms, commercial buildings, plots and farmhouses — for sale, rent and lease.",
  },
  {
    q: "I want to sell my property. What happens after I submit the form?",
    a: "A consultant calls you to understand the property and your goals, reviews comparable properties to suggest a realistic asking range, and agrees how you would like it marketed — publicly or privately to qualified buyers.",
  },
  {
    q: "Do you help NRIs?",
    a: "Yes. We coordinate video walkthroughs, visits by your representatives and documentation for owners and buyers who live outside India, working alongside your lawyer.",
  },
];
