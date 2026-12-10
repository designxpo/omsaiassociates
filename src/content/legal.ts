import { BRAND } from "./site";
import type { SiteSettings } from "@/lib/settings";

/**
 * Privacy policy and terms of use, written with India's Digital Personal Data Protection Act, 2023 in mind.
 * IMPORTANT: these texts are a starting point and must be reviewed by a qualified legal professional before launch
 * (see docs/CONTENT-NEEDED.md). Contact details are filled in from Admin → Settings.
 */

export interface LegalSection {
  heading: string;
  paragraphs?: string[];
  bullets?: string[];
}

export const LEGAL_UPDATED = "2026-12-10";

function contactLine(s: SiteSettings): string {
  const parts: string[] = [];
  if (s.email) parts.push(`email ${s.email}`);
  if (s.phone) parts.push(`call ${s.phone}`);
  if (s.address) parts.push(`write to us at ${s.address.replace(/\s*\n\s*/g, ", ")}`);
  return parts.length ? `You can ${parts.join(", or ")}.` : "You can reach us through the contact page on this website.";
}

export function privacySections(s: SiteSettings): LegalSection[] {
  const name = BRAND.name;
  return [
    {
      heading: "Who we are",
      paragraphs: [
        `${name} ("we", "us", "our") is a real estate consultancy serving Delhi, Gurugram, Noida and the wider NCR. This policy explains how we collect, use, share and protect personal data when you use this website or contact us about a property. For the purposes of the Digital Personal Data Protection Act, 2023, we are the data fiduciary for the personal data described here.`,
      ],
    },
    {
      heading: "What we collect",
      paragraphs: ["We collect only what we need to help you with your property requirement:"],
      bullets: [
        "Details you give us: your name, phone number and email address, and information about your requirement — such as locality, property type, budget, size, timeline and any message you write.",
        "If you are a property owner: details of the property you would like to sell or rent out, and any documents you choose to share with us.",
        "If you request a site visit: the property you are interested in and your preferred date.",
        "How you found us: the page you enquired from, the referring website and campaign tags (for example, UTM parameters) attached to the link you followed.",
        "Technical data: your IP address, which we keep only in a one-way hashed form to prevent spam and abuse, and — where analytics is enabled — information about pages visited and the device and browser used, collected through cookies.",
        "Information from others: enquiries passed to us through our lead management tools, property portals, referrals or brokers we work with.",
      ],
    },
    {
      heading: "How we use it",
      bullets: [
        "To respond to your enquiry and understand your requirement.",
        "To find, check and share properties that match your requirement, and to arrange site visits.",
        "To contact you about your requirement by phone, WhatsApp, SMS or email.",
        "If you are an owner, to market your property in the way you have agreed with us.",
        "To keep records of our conversations and follow-ups so that we can serve you consistently.",
        "To understand how our website is used and improve it.",
        "To prevent fraud, spam and misuse of our website.",
        "To meet our legal and regulatory obligations.",
      ],
    },
    {
      heading: "Your consent",
      paragraphs: [
        "When you submit a form on this website, you give your consent for us to process your personal data for the purposes above. You may withdraw your consent at any time by contacting us. Withdrawing consent does not affect processing that took place before you withdrew it, but we may no longer be able to help with your requirement.",
      ],
    },
    {
      heading: "Who we share it with",
      paragraphs: ["We do not sell your personal data. We share it only where it is needed to help you, and only as much as is necessary:"],
      bullets: [
        "Property owners, buyers, tenants and co-operating brokers, to the extent needed to progress your requirement — for example, to arrange a visit or a negotiation.",
        "Service providers who process data on our behalf — such as website hosting, database, email delivery, analytics and our lead management system — under contractual obligations to protect it.",
        "Government authorities, courts or regulators where we are required to by law.",
      ],
    },
    {
      heading: "How long we keep it",
      paragraphs: [
        "We keep personal data for as long as it is needed for the purposes described in this policy — typically while we are helping you and for a reasonable period afterwards so that we can respond to follow-up questions — and for longer only where the law requires it. After that, we delete it or anonymise it.",
      ],
    },
    {
      heading: "Your rights",
      paragraphs: ["Under the Digital Personal Data Protection Act, 2023, you have the right to:"],
      bullets: [
        "Obtain a summary of the personal data we hold about you and how we process it.",
        "Have inaccurate or incomplete data corrected, completed or updated.",
        "Have your personal data erased where it is no longer needed, unless we must keep it by law.",
        "Withdraw your consent at any time.",
        "Have your grievances addressed by us.",
        "Nominate another person to exercise these rights on your behalf in the event of death or incapacity.",
      ],
    },
    {
      heading: "Cookies and analytics",
      paragraphs: [
        "This website uses a small number of essential cookies, such as a sign-in cookie for our staff. Where analytics is enabled, we use tools such as Google Analytics or Google Tag Manager, which set cookies to help us understand how the site is used. You can block or delete cookies in your browser settings; the website will continue to work for enquiries.",
      ],
    },
    {
      heading: "Security",
      paragraphs: [
        "We use reasonable technical and organisational safeguards to protect your data, including encrypted connections, access controls and limiting access to the people who need it. No method of transmission or storage is completely secure, so we cannot guarantee absolute security.",
      ],
    },
    {
      heading: "Children",
      paragraphs: ["This website is not intended for children under 18, and we do not knowingly collect their personal data."],
    },
    {
      heading: "Links to other websites",
      paragraphs: ["Our website may link to other websites, such as maps or social media. We are not responsible for their privacy practices; please read their policies."],
    },
    {
      heading: "Changes to this policy",
      paragraphs: ["We may update this policy from time to time. The date at the top of this page shows when it was last changed."],
    },
    {
      heading: "Contact and grievances",
      paragraphs: [
        `For any question, request or grievance about your personal data, please contact us. ${contactLine(s)} We will respond within a reasonable time. If you are not satisfied with our response, you may approach the Data Protection Board of India.`,
      ],
    },
  ];
}

export function termsSections(s: SiteSettings): LegalSection[] {
  const name = BRAND.name;
  return [
    {
      heading: "About these terms",
      paragraphs: [
        `These terms govern your use of this website, operated by ${name}. By using the website, you agree to them. If you do not agree, please do not use the website.`,
      ],
    },
    {
      heading: "Our services",
      paragraphs: [
        `${name} is a real estate consultancy. This website describes our services and lets you share a requirement or enquire about a property. Nothing on this website is an offer, a contract or a commitment to sell, buy, let or lease any property. Any engagement with us — including fees — is agreed separately and in writing.`,
        ...(s.reraNumber ? [`Our real estate agent registration number is ${s.reraNumber}.`] : []),
      ],
    },
    {
      heading: "Property information",
      bullets: [
        "Property details are provided by owners and other third parties. We take reasonable steps to check key facts before publishing them, but we cannot guarantee that any information is complete or accurate.",
        "Availability, prices and terms can change at any time and are confirmed only when a transaction is agreed in writing.",
        "Some photographs on this website are representative: licensed or computer-generated images used to illustrate a type of property or an area. They are marked \"Representative image\" (or described as representative nearby) and do not show a specific listing, its condition or its surroundings. Photographs in a listing's own gallery are of that property unless marked otherwise.",
        "Before committing to any property, please verify its title, approvals and other details independently, with the help of a qualified lawyer. For new projects, check the project's registration with the relevant Real Estate Regulatory Authority.",
      ],
    },
    {
      heading: "Guides are not professional advice",
      paragraphs: [
        "Our insights and guides are general information. They are not legal, financial or tax advice and may not reflect the latest rules. Please take professional advice for your own situation.",
      ],
    },
    {
      heading: "Your enquiries",
      bullets: [
        "Please give accurate information when you contact us.",
        "Only share another person's details with their permission.",
        "By submitting a form, you agree that we may contact you about your requirement as described in our privacy policy.",
      ],
    },
    {
      heading: "Acceptable use",
      paragraphs: ["You must not:"],
      bullets: [
        "Use the website for any unlawful purpose or to submit false, misleading or spam enquiries.",
        "Copy, scrape or harvest content or data from the website by automated means without our written permission.",
        "Attempt to gain unauthorised access to the website, its administration area or its systems, or interfere with their operation.",
      ],
    },
    {
      heading: "Intellectual property",
      paragraphs: [
        `The ${name} name, logo, website design, text and illustrations belong to ${name} or its licensors. You may view and share pages for personal, non-commercial use, but you may not reproduce them for commercial purposes without permission.`,
      ],
    },
    {
      heading: "Other websites",
      paragraphs: ["Links to other websites are provided for convenience. We do not control and are not responsible for their content."],
    },
    {
      heading: "Limitation of liability",
      paragraphs: [
        `To the extent permitted by law, ${name} is not liable for any loss arising from reliance on information on this website or from the website being unavailable. Nothing in these terms limits any liability that cannot be limited under applicable law.`,
      ],
    },
    {
      heading: "Governing law",
      paragraphs: ["These terms are governed by the laws of India. The courts at Delhi shall have jurisdiction over any dispute relating to them."],
    },
    {
      heading: "Changes",
      paragraphs: ["We may update these terms from time to time. The date at the top of this page shows when they were last changed."],
    },
    {
      heading: "Contact",
      paragraphs: [`Questions about these terms? ${contactLine(s)}`],
    },
  ];
}
