import type { Article } from "./types";

/**
 * Editorial articles. Written answer-first (quick answer → takeaways → sections → FAQs)
 * so search engines and AI answer engines can quote them accurately. Avoid exact fees,
 * rates or legal thresholds that change — point readers to the official source instead.
 */
export const ARTICLES: Article[] = [
  {
    slug: "builder-floor-buying-checklist-south-delhi",
    title: "Buying a Builder Floor in South Delhi: The Due-Diligence Checklist",
    description:
      "What to check before buying a builder floor in Green Park, Hauz Khas, GK or any South Delhi colony — approvals, title, parking, roof rights and the documents to ask for.",
    category: "Buying",
    publishedAt: "2026-12-10",
    updatedAt: "2026-12-10",
    readingMinutes: 7,
    quickAnswer:
      "Before buying a builder floor in South Delhi, verify the sanctioned building plan and completion certificate, the full title chain for the plot and the floor, freehold status, the exact parking slot and roof rights written into the documents, and any collaboration agreement between the owner and builder. Have a property lawyer review everything before you pay a token amount.",
    keyTakeaways: [
      "A builder floor is an independent floor in a low-rise building — what it includes (parking, roof, basement) must be written down.",
      "The sanctioned plan and completion certificate tell you whether what was built is what was approved.",
      "Collaboration-built floors need extra title checks.",
      "Never pay a token without seeing the documents first.",
    ],
    sections: [
      {
        heading: "What exactly is a builder floor?",
        paragraphs: [
          "In Delhi's plotted colonies, many original houses have been rebuilt as low-rise buildings with stilt parking and three or four residential floors above. Each floor is usually sold as a separate unit with an undivided share in the land. That is a builder floor.",
          "Because several owners share one plot, the value of a floor depends heavily on what it includes: a specific parking slot, terrace or roof rights, a basement, and its share of common areas such as the lift and staircase.",
        ],
      },
      {
        heading: "Which approvals should a builder floor have?",
        paragraphs: [
          "Ask for the sanctioned building plan from the municipal corporation and the completion or occupancy certificate for the building. Compare the plan with what was actually built — extra floors, covered balconies or merged areas can be deviations that create problems later.",
        ],
        bullets: [
          "Sanctioned building plan (and any revised sanction).",
          "Completion / occupancy certificate.",
          "Structural safety or stability certificate where applicable.",
          "Lift installation and licence documents if the building has a lift.",
        ],
      },
      {
        heading: "How do I check the title of a builder floor?",
        paragraphs: [
          "Trace ownership of the plot back to the original allotment or conveyance, then follow every subsequent transfer to the current seller. If the building was built under an owner–builder collaboration, read the collaboration agreement: it defines which floors belong to the owner and which to the builder.",
          "Confirm whether the property is freehold or leasehold, and ask for an encumbrance search to check for any loans or charges registered against it.",
        ],
        bullets: [
          "Previous sale deeds and the original allotment or conveyance deed.",
          "Collaboration agreement (for builder-developed floors).",
          "Freehold conversion deed, if converted from leasehold.",
          "Encumbrance check and loan closure letters for any past mortgage.",
          "Property tax receipts and utility bills in the seller's name.",
        ],
      },
      {
        heading: "Why do parking and roof rights matter so much?",
        paragraphs: [
          "In a stilt-parking building there are only a few spaces, and disputes over them are common. Make sure the sale deed names your exact slot. Roof or terrace rights usually belong to one floor — typically the top floor — and add meaningful value. If they matter to you, they must be in writing.",
        ],
      },
      {
        heading: "What should I do before paying a token amount?",
        paragraphs: [
          "See the documents first, agree the main terms in writing (price, what is included, payment schedule, handover date) and have a property lawyer review the papers. A small delay at this stage is far cheaper than a dispute later.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is a builder floor a good investment in South Delhi?",
        a: "Builder floors are the most common home format in South Delhi's plotted colonies and remain in steady demand, but each floor's value depends on its approvals, title, location and what it includes. Judge each one on its own documents rather than on the format.",
      },
      {
        q: "Can I get a home loan on a builder floor?",
        a: "Banks commonly lend on builder floors when the approvals and title are clear. A lender's legal and technical checks can also act as an extra layer of diligence.",
      },
      {
        q: "What is the difference between a builder floor and an apartment?",
        a: "A builder floor is usually one floor in a low-rise building on an individual plot, shared with a few other owners. An apartment is a unit in a larger multi-storey project or society with shared amenities and a management body.",
      },
    ],
    relatedLocalities: ["green-park", "hauz-khas", "greater-kailash", "safdarjung-enclave"],
    cta: "buy",
  },
  {
    slug: "green-park-vs-hauz-khas",
    title: "Green Park vs Hauz Khas: Which South Delhi Colony Suits You?",
    description:
      "An honest comparison of Green Park and Hauz Khas for buyers and tenants — location, housing, lifestyle and what to check in each.",
    category: "Localities",
    publishedAt: "2026-12-10",
    updatedAt: "2026-12-10",
    readingMinutes: 5,
    quickAnswer:
      "Green Park suits people who want a busy, convenient address with its own market and Yellow Line station, while Hauz Khas suits those who value green space, heritage and a quieter residential setting beside the Deer Park and the Hauz Khas metro interchange. Both are dominated by builder floors, so the specific building usually matters more than the colony.",
    keyTakeaways: [
      "Both colonies are adjacent and share easy access to Aurobindo Marg.",
      "Green Park: market convenience and its own Yellow Line station.",
      "Hauz Khas: parks, heritage and a Yellow/Magenta interchange.",
      "Compare individual floors on approvals, parking and light — not just the colony name.",
    ],
    sections: [
      {
        heading: "How do Green Park and Hauz Khas compare on location?",
        paragraphs: [
          "The two colonies sit next to each other along Aurobindo Marg. Green Park has its own station on the Yellow Line; Hauz Khas station, one stop south, is an interchange with the Magenta Line — useful if you travel towards Noida, Nehru Place or the airport side.",
        ],
      },
      {
        heading: "What is daily life like in each?",
        paragraphs: [
          "Green Park's market is a busy hub for dining, groceries and services, which makes everyday errands easy. Hauz Khas is defined more by its green spaces — the Deer Park, district park and the medieval reservoir — with Hauz Khas Village bringing cafés and galleries.",
        ],
      },
      {
        heading: "What kind of homes will I find?",
        paragraphs: [
          "Both colonies are mostly builder floors on individual plots, with some independent houses. In Hauz Khas, plots near protected monuments can face construction restrictions, which matters if you plan to rebuild. In Green Park, stock is deep and varied in age.",
        ],
      },
      {
        heading: "How should I decide?",
        bullets: [
          "List your daily routes and check which metro line helps most.",
          "Decide how much you value park views and quiet versus market convenience.",
          "Shortlist specific floors in both colonies and compare them side by side on approvals, parking, light and condition.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is Hauz Khas quieter than Green Park?",
        a: "The residential parts of Hauz Khas are generally calmer, while Green Park's market area is busier. Within each colony, the specific street makes a big difference.",
      },
      {
        q: "Which has better metro access?",
        a: "Green Park has a Yellow Line station; Hauz Khas has an interchange between the Yellow and Magenta Lines. Which is better depends on where you travel.",
      },
    ],
    relatedLocalities: ["green-park", "hauz-khas", "green-park-extension", "hauz-khas-enclave"],
    cta: "buy",
  },
  {
    slug: "documents-to-check-resale-property-delhi",
    title: "Documents to Check Before Buying Resale Property in Delhi NCR",
    description:
      "The essential documents for a resale flat, builder floor or house in Delhi, Gurugram or Noida — and what each one proves.",
    category: "Documents",
    publishedAt: "2026-12-10",
    updatedAt: "2026-12-10",
    readingMinutes: 6,
    quickAnswer:
      "For a resale property in Delhi NCR, check the chain of title deeds back to the original allotment, the approved building plan and completion or occupancy certificate, freehold or lease status (and authority transfer requirements in Noida and Gurugram), an encumbrance search, society or developer no-dues and NOCs, and up-to-date property tax and utility payments.",
    keyTakeaways: [
      "Title: an unbroken chain of registered documents to the current seller.",
      "Approvals: sanctioned plan plus completion or occupancy certificate.",
      "Tenure: freehold or leasehold — Noida is largely authority leasehold.",
      "Dues: society, developer, tax and utility bills must be clear.",
    ],
    sections: [
      {
        heading: "Which documents prove ownership?",
        bullets: [
          "Current sale deed or conveyance deed in the seller's name.",
          "All previous sale deeds back to the original allotment.",
          "Mutation records showing the seller as owner in municipal records.",
          "If inherited: succession documents such as a will with probate or legal heir certificate, and relinquishment deeds from other heirs.",
        ],
      },
      {
        heading: "Which documents prove the building is legal?",
        bullets: [
          "Sanctioned building plan.",
          "Completion certificate or occupancy certificate.",
          "For apartments in projects: the developer's approvals and, for newer projects, RERA registration.",
        ],
      },
      {
        heading: "How does tenure change the paperwork?",
        paragraphs: [
          "Many older Delhi properties were originally leasehold (for example DDA allotments) and have since been converted to freehold — ask for the conversion deed. In Noida, most property is on long-term lease from the Noida Authority, so transfers follow the Authority's process and charges. In Gurugram's developer projects, check the conveyance deed and the occupation certificate for the tower.",
        ],
      },
      {
        heading: "What about loans, dues and disputes?",
        bullets: [
          "Encumbrance search at the sub-registrar's office for registered charges.",
          "Loan closure letter and original documents returned by the bank if the property was mortgaged.",
          "Society or developer no-dues certificate and NOC for transfer.",
          "Latest property tax, electricity and water bills.",
        ],
      },
      {
        heading: "Who should review the documents?",
        paragraphs: [
          "We help you collect and organise documents, but a qualified property lawyer should review them before you pay a token or sign an agreement. If you are taking a home loan, the bank's legal review is an additional check — not a replacement for your own.",
        ],
      },
    ],
    faqs: [
      {
        q: "What is an encumbrance certificate?",
        a: "It is a record of registered transactions and charges against a property for a period. It helps confirm that there are no registered loans or claims against the property you are buying.",
      },
      {
        q: "Do I need RERA registration for a resale flat?",
        a: "RERA registration applies to projects; for a resale unit in a newer project it helps to confirm the project's registration and that the occupancy certificate has been issued.",
      },
    ],
    relatedLocalities: ["saket", "dwarka", "noida-central", "golf-course-road"],
    cta: "buy",
  },
  {
    slug: "how-to-prepare-property-for-sale-delhi-ncr",
    title: "How to Prepare Your Property for Sale in Delhi NCR",
    description:
      "A practical guide for owners selling a home in Delhi, Gurugram or Noida — pricing, documents, presentation and choosing the right buyers.",
    category: "Selling",
    publishedAt: "2026-12-10",
    updatedAt: "2026-12-10",
    readingMinutes: 5,
    quickAnswer:
      "To sell a property well in Delhi NCR, gather your title and approval documents before you list, price against genuinely comparable recent asking prices, fix small defects and photograph the home in daylight, and screen buyers for budget and seriousness before visits. Agree terms in writing early so negotiations stay clear.",
    keyTakeaways: [
      "Ready documents shorten the time from offer to registration.",
      "Price on comparable properties, not on hopes or old highs.",
      "Good daylight photographs and minor repairs pay for themselves.",
      "Qualify buyers before visits to protect your time and privacy.",
    ],
    sections: [
      {
        heading: "Which documents should I prepare before listing?",
        bullets: [
          "Sale deed and previous title documents.",
          "Sanctioned plan and completion or occupancy certificate.",
          "Freehold conversion deed or authority lease papers, if applicable.",
          "Latest property tax and utility bills; society no-dues if applicable.",
          "Loan closure letter if the property was mortgaged.",
        ],
      },
      {
        heading: "How do I set the right asking price?",
        paragraphs: [
          "Compare with properties that are genuinely similar — same colony or society, similar size, age, floor and features. Asking prices are a starting point; negotiated outcomes are usually lower. A realistic price attracts serious buyers early, when interest is highest.",
        ],
      },
      {
        heading: "How should I present the property?",
        bullets: [
          "Fix leaks, seepage and broken fittings.",
          "Declutter and clean thoroughly before photographs and visits.",
          "Photograph in natural daylight with lights on.",
          "Write down accurate facts: area, floor, parking, lift, approvals.",
        ],
      },
      {
        heading: "How do I avoid wasting time on the wrong buyers?",
        paragraphs: [
          "Ask about budget, financing and timeline before arranging a visit. We qualify every buyer before they see your property and share only what you are comfortable sharing publicly.",
        ],
      },
    ],
    faqs: [
      {
        q: "Should I sell my property privately or list it publicly?",
        a: "Both can work. Private marketing to qualified buyers offers discretion; a public listing reaches more people. Many owners start privately and widen the search if needed.",
      },
      {
        q: "Can you guarantee a sale price or timeline?",
        a: "No honest consultant can guarantee either. We can give you a realistic view of the market, prepare your property well and bring serious buyers.",
      },
    ],
    relatedLocalities: ["green-park", "greater-kailash", "golf-course-road", "noida-expressway"],
    cta: "sell",
  },
  {
    slug: "renting-in-south-delhi-tenant-checklist",
    title: "Renting a Home in South Delhi: A Tenant's Checklist",
    description:
      "What tenants should check before renting a builder floor or flat in South Delhi — agreement terms, police verification, deposits, maintenance and move-in.",
    category: "Renting",
    publishedAt: "2026-12-10",
    updatedAt: "2026-12-10",
    readingMinutes: 5,
    quickAnswer:
      "Before renting in South Delhi, confirm the landlord's ownership, agree the rent, deposit, lock-in, notice period and maintenance responsibilities in a written rent agreement, complete tenant police verification, document the flat's condition with photographs at move-in, and clarify parking and how electricity and water are billed.",
    keyTakeaways: [
      "Get everything in a written, signed rent agreement.",
      "Tenant police verification is required in Delhi.",
      "Photograph the property's condition on move-in day.",
      "Clarify parking, maintenance and utility billing upfront.",
    ],
    sections: [
      {
        heading: "What should the rent agreement include?",
        bullets: [
          "Monthly rent, due date and annual escalation.",
          "Security deposit amount and the conditions for refund.",
          "Lock-in period and notice period for both sides.",
          "Who pays for maintenance, repairs, society charges and utilities.",
          "List of fittings and furniture provided.",
        ],
      },
      {
        heading: "What is tenant police verification?",
        paragraphs: [
          "Delhi Police requires landlords to verify tenants. The process can be completed online through the Delhi Police portal. It protects both landlord and tenant, so make sure it is done before you move in.",
        ],
      },
      {
        heading: "What should I check during the visit?",
        bullets: [
          "Water pressure, storage and supply timings.",
          "Power backup and how electricity is metered.",
          "Natural light, ventilation and any seepage.",
          "Parking slot and access to the lift.",
        ],
      },
      {
        heading: "How do I protect my deposit?",
        paragraphs: [
          "Photograph and video every room on move-in day and share the files with the landlord. Keep receipts of rent payments. At move-out, a clear record of the original condition makes the deposit discussion simple.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is a rent agreement mandatory in Delhi?",
        a: "A written, signed agreement is strongly recommended to protect both parties. Agreements beyond a certain duration require registration — ask a lawyer which applies to your lease.",
      },
      {
        q: "Can you help me find a rental in Green Park or Hauz Khas?",
        a: "Yes. Share your budget, configuration and move-in date and we will shortlist suitable options.",
      },
    ],
    relatedLocalities: ["green-park", "hauz-khas", "malviya-nagar", "saket"],
    cta: "rent",
  },
  {
    slug: "choosing-commercial-property-delhi-ncr",
    title: "Choosing Commercial Property in Delhi NCR: Offices, Shops and Showrooms",
    description:
      "How to choose an office, shop or showroom in Delhi, Gurugram or Noida — permitted use, efficiency, lease terms and the costs beyond rent.",
    category: "Commercial",
    publishedAt: "2026-12-10",
    updatedAt: "2026-12-10",
    readingMinutes: 6,
    quickAnswer:
      "When choosing commercial property in Delhi NCR, confirm that the space is legally permitted for your use, compare carpet area to chargeable area, add maintenance, power backup and parking to the rent to see the real cost, and negotiate the lock-in, escalation and rent-free fit-out period before signing.",
    keyTakeaways: [
      "Permitted use comes first — not every floor can host every business.",
      "Efficiency (carpet vs chargeable area) changes the real rent.",
      "Total occupancy cost includes maintenance, power and parking.",
      "Lock-in, escalation and fit-out period are all negotiable.",
    ],
    sections: [
      {
        heading: "Is the space permitted for my business?",
        paragraphs: [
          "In Delhi, mixed-use and commercial streets have specific rules about which floors and activities are permitted, and some conversions involve charges. In Gurugram and Noida, check the building's approvals for commercial use. Confirm this before you negotiate.",
        ],
      },
      {
        heading: "How do I compare offices fairly?",
        bullets: [
          "Ask for both carpet area and chargeable (super) area.",
          "Compare monthly maintenance and what it covers.",
          "Check power backup capacity, air-conditioning hours and parking ratio.",
          "Consider fit-out condition — a furnished space can save months.",
        ],
      },
      {
        heading: "What matters for shops and showrooms?",
        bullets: [
          "Frontage, visibility and footfall at the times you trade.",
          "Signage rights and restrictions.",
          "Loading access and customer parking.",
        ],
      },
      {
        heading: "Which lease terms should I negotiate?",
        bullets: [
          "Lock-in period and exit conditions.",
          "Annual or periodic escalation.",
          "Rent-free period for fit-out.",
          "Security deposit and its refund conditions.",
        ],
      },
    ],
    faqs: [
      {
        q: "Do you help businesses lease office space in Gurugram?",
        a: "Yes — including Cyber City, MG Road and Golf Course Road, as well as Delhi's commercial districts.",
      },
      {
        q: "Can you help me lease out my shop or office?",
        a: "Yes. We find suitable tenants, negotiate terms and coordinate the lease documentation.",
      },
    ],
    relatedLocalities: ["cyber-city", "south-extension", "rajouri-garden", "golf-course-road"],
    cta: "commercial",
  },
  {
    slug: "buying-property-in-gurugram-what-to-check",
    title: "Buying Property in Gurugram: What to Check Before You Commit",
    description:
      "A buyer's guide to Gurugram — RERA registration, occupation certificate, conveyance deed, maintenance charges and comparing ready versus under-construction homes.",
    category: "Buying",
    publishedAt: "2026-12-10",
    updatedAt: "2026-12-10",
    readingMinutes: 6,
    quickAnswer:
      "Before buying in Gurugram, check the project's registration with Haryana RERA, the occupation certificate for your tower, conveyance deed status, actual carpet area, maintenance charges and any dues, and the developer's delivery record. For under-construction homes, compare construction progress with the payment plan.",
    keyTakeaways: [
      "Verify the project on the Haryana RERA website.",
      "The occupation certificate is the key document for ready homes.",
      "Compare carpet area, not just super area.",
      "Maintenance charges add to the true monthly cost.",
    ],
    sections: [
      {
        heading: "How do I verify a project's RERA registration?",
        paragraphs: [
          "Haryana's Real Estate Regulatory Authority publishes registered projects on its official website. Match the registration number on the developer's documents, and review the declared completion date and approvals.",
        ],
      },
      {
        heading: "What is the occupation certificate and why does it matter?",
        paragraphs: [
          "The occupation certificate confirms that the building was completed in line with approvals and is fit to occupy. Without it, you may face difficulties with utilities, registration and resale.",
        ],
      },
      {
        heading: "Ready-to-move or under-construction?",
        paragraphs: [
          "Ready-to-move homes let you inspect the actual unit and avoid delivery risk. Under-construction projects can offer more unit choice, but your money is tied to the developer's ability to deliver. Compare both on total cost, timeline and risk.",
        ],
      },
      {
        heading: "What are the hidden costs?",
        bullets: [
          "Maintenance charges and the interest-free maintenance security.",
          "Club membership and parking charges, if separate.",
          "Stamp duty and registration charges — confirm the current rates on the official Haryana portal.",
          "Transfer charges for resale in under-construction projects.",
        ],
      },
    ],
    faqs: [
      {
        q: "Is Golf Course Road or Golf Course Extension Road better?",
        a: "Golf Course Road is more established with older premium projects; Golf Course Extension Road has newer projects with more under-construction options. The right choice depends on budget, timeline and preference for new versus established.",
      },
      {
        q: "Do you help with property in Gurugram as well as Delhi?",
        a: "Yes. We work across Delhi, Gurugram and Noida.",
      },
    ],
    relatedLocalities: ["golf-course-road", "golf-course-extension-road", "dwarka-expressway", "dlf-phases"],
    cta: "buy",
  },
];

export function getArticle(slug: string): Article | undefined {
  return ARTICLES.find((a) => a.slug === slug);
}

export const ARTICLE_CATEGORIES = Array.from(new Set(ARTICLES.map((a) => a.category)));
