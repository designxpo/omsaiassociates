import type { Locality } from "./types";

/**
 * Locality guides. Content is original and deliberately avoids claims about prices,
 * appreciation, safety, school quality or exact travel times. Set `published: false`
 * for any area the business does not actively serve — the page and sitemap entry disappear.
 */
export const LOCALITIES: Locality[] = [
  // ───────────────────────────── South Delhi ─────────────────────────────
  {
    slug: "green-park",
    name: "Green Park",
    region: "south-delhi",
    city: "Delhi",
    published: true,
    priority: 1,
    tagline: "A central South Delhi address with its own metro station and a lively market.",
    summary:
      "Green Park is an established South Delhi colony off Aurobindo Marg, known for modern builder floors, a busy neighbourhood market and the Green Park station on the Yellow Line. It suits families and professionals who want a central address with everyday conveniences close by.",
    intro: [
      "Green Park sits on the Aurobindo Marg spine between AIIMS and Hauz Khas, which makes it one of the most connected residential colonies in South Delhi. The Green Park metro station on the Yellow Line, the main market with its cafés, restaurants and daily-needs stores, and quick access to Hauz Khas and Safdarjung Enclave make it easy to live here without long drives.",
      "Most of the original houses in Green Park have been redeveloped into builder floors, so the colony offers a wide spread of ages and specifications — from recently completed floors with lifts and modern kitchens to older buildings with larger rooms. Independent houses still exist but change hands rarely. This is home turf for Om Sai Associates, and much of what we handle here comes through direct relationships with owners in the colony.",
    ],
    highlights: [
      { title: "Connectivity", body: "Green Park metro station (Yellow Line) and Aurobindo Marg connect the colony to central Delhi, Gurugram and the rest of South Delhi." },
      { title: "Everyday living", body: "The Green Park market covers dining, groceries, pharmacies and services, with Hauz Khas Village and the Deer Park a short distance away." },
      { title: "Housing stock", body: "Predominantly builder floors on individual plots, many with stilt parking and lifts, plus a small number of independent houses." },
    ],
    propertyMix: ["builder-floor", "independent-house", "commercial-retail", "commercial-office"],
    checks: [
      "Whether the floor was built to a sanctioned plan and has a completion or occupancy certificate.",
      "Exactly which parking slot in the stilt comes with the floor, and whether it is written into the sale documents.",
      "Roof and terrace rights — they usually belong to a specific floor and affect value.",
      "Freehold status of the plot and the chain of title for the floor.",
    ],
    sellerNote:
      "Green Park floors are compared closely on age, lift, parking and the plot's position in the colony. We present your floor with accurate facts and photographs, screen buyers before visits, and coordinate the paperwork through to registration.",
    nearby: ["green-park-extension", "hauz-khas", "safdarjung-enclave", "gulmohar-park", "hauz-khas-enclave"],
    faqs: [
      {
        q: "Which metro station serves Green Park?",
        a: "Green Park has its own station on the Delhi Metro Yellow Line, on Aurobindo Marg. The Hauz Khas interchange (Yellow and Magenta Lines) is one stop to the south.",
      },
      {
        q: "What type of property is most common in Green Park?",
        a: "Builder floors — independent floors in low-rise buildings, usually with stilt parking. Independent houses exist but are rarely offered for sale, and commercial space is concentrated around the market.",
      },
      {
        q: "What should I check before buying a builder floor in Green Park?",
        a: "Check the sanctioned building plan and completion certificate, the allotted parking slot, roof rights, the freehold status of the plot and the full title chain for the floor. We help you collect these documents before you make an offer.",
      },
    ],
    seoTitle: "Green Park Delhi Property — Builder Floors for Sale & Rent",
    seoDescription:
      "Buy, sell or rent builder floors and homes in Green Park, South Delhi. Local, consultancy-led guidance from Om Sai Associates on the right floor, paperwork and price.",
  },
  {
    slug: "hauz-khas",
    name: "Hauz Khas",
    region: "south-delhi",
    city: "Delhi",
    published: true,
    priority: 2,
    tagline: "Heritage, green space and a metro interchange in the middle of South Delhi.",
    summary:
      "Hauz Khas is a residential colony in South Delhi built around the medieval Hauz Khas reservoir, the Deer Park and Hauz Khas Village. It offers builder floors and independent homes close to the Hauz Khas metro interchange on the Yellow and Magenta Lines.",
    intro: [
      "Few Delhi colonies combine history and greenery the way Hauz Khas does. The medieval reservoir and its surrounding monuments, the Deer Park and the wider district park give the area a sense of openness that is rare this close to the city centre, while Hauz Khas Village adds galleries, boutiques and restaurants.",
      "The residential colony itself is calm and largely made up of builder floors and independent houses on individual plots. The Hauz Khas metro station is an interchange between the Yellow and Magenta Lines, which makes commuting towards Gurugram, Noida and central Delhi straightforward.",
    ],
    highlights: [
      { title: "Green and historic", body: "The Hauz Khas complex, Deer Park and district park sit at the edge of the colony — rare open space in South Delhi." },
      { title: "Metro interchange", body: "Hauz Khas station connects the Yellow Line and the Magenta Line." },
      { title: "Housing stock", body: "Builder floors and independent houses on plotted streets; park-facing and corner plots are particularly sought after." },
    ],
    propertyMix: ["builder-floor", "independent-house", "commercial-retail"],
    checks: [
      "Whether the plot is near protected monuments — construction close to them can be restricted, which matters if you plan to rebuild.",
      "The sanctioned plan, completion certificate and actual built-up area compared with what is advertised.",
      "Parking allocation and access in narrower lanes.",
      "For rentals: the terms on maintenance of common areas and the lift.",
    ],
    sellerNote:
      "Buyers in Hauz Khas pay attention to the park, light and the plot's exact position. We describe these honestly, prepare a clear fact sheet and documents in advance, and bring only qualified buyers for visits.",
    nearby: ["hauz-khas-enclave", "green-park", "safdarjung-enclave", "green-park-extension", "malviya-nagar"],
    faqs: [
      {
        q: "Is Hauz Khas good for families?",
        a: "Many families choose Hauz Khas for its parks, quieter residential lanes and central location. Whether it suits you depends on your budget, the specific street and how you travel — we help you compare it with nearby colonies such as Green Park and Safdarjung Enclave.",
      },
      {
        q: "Which metro lines serve Hauz Khas?",
        a: "Hauz Khas metro station is an interchange between the Yellow Line and the Magenta Line.",
      },
      {
        q: "Can I rebuild a house in Hauz Khas?",
        a: "Often yes, but plots near protected monuments can face construction restrictions, and every rebuild needs a sanctioned plan. Confirm the applicable rules for the specific plot before you buy with redevelopment in mind.",
      },
    ],
    seoTitle: "Hauz Khas Property — Floors & Houses for Sale and Rent",
    seoDescription:
      "Builder floors and independent houses in Hauz Khas, South Delhi. Buy, sell or rent with consultancy-led guidance on plots, paperwork and pricing from Om Sai Associates.",
  },
  {
    slug: "green-park-extension",
    name: "Green Park Extension",
    region: "south-delhi",
    city: "Delhi",
    published: true,
    priority: 3,
    tagline: "Green Park's quieter neighbour, close to Yusuf Sarai and Aurobindo Marg.",
    summary:
      "Green Park Extension is a residential colony adjoining Green Park in South Delhi, close to Yusuf Sarai and Aurobindo Marg. It is mostly builder floors and appeals to buyers and tenants who want the Green Park location in a slightly quieter setting.",
    intro: [
      "Green Park Extension shares most of Green Park's advantages — Aurobindo Marg, the Green Park metro station and the markets of Green Park and Yusuf Sarai are all close — while its internal streets tend to be calmer.",
      "Housing is largely builder floors, with a mix of recently rebuilt and older buildings. That range makes it a useful option for buyers comparing several Green Park-area floors, and for tenants looking for a central South Delhi address.",
    ],
    highlights: [
      { title: "Location", body: "Close to Aurobindo Marg, Yusuf Sarai and the Green Park metro station." },
      { title: "Housing stock", body: "Mostly builder floors of varying ages, from older buildings to recent rebuilds." },
      { title: "Who it suits", body: "Buyers and tenants who want the Green Park address in a quieter pocket." },
    ],
    propertyMix: ["builder-floor", "independent-house"],
    checks: [
      "Age of the building and the condition of common services — lift, water storage and electrical risers.",
      "Sanctioned plan and completion certificate for the floor.",
      "Parking slot allocation in the stilt.",
    ],
    sellerNote:
      "Buyers here often compare against Green Park Main. We position your floor on its real strengths — layout, condition, parking and light — and support you through to registration.",
    nearby: ["green-park", "gulmohar-park", "safdarjung-enclave", "hauz-khas"],
    faqs: [
      {
        q: "How is Green Park Extension different from Green Park?",
        a: "The two colonies adjoin each other and share the same metro station and markets. Green Park Extension is often a little quieter internally; the right choice comes down to the specific building, floor and street.",
      },
      {
        q: "Is Green Park Extension good for renting?",
        a: "Its central location and metro access make it popular with tenants. Ask about maintenance arrangements, parking and lift access for any floor you consider.",
      },
    ],
    seoTitle: "Green Park Extension Property — Floors for Sale & Rent",
    seoDescription:
      "Builder floors for sale and rent in Green Park Extension, South Delhi. Local guidance on buildings, parking and paperwork from Om Sai Associates.",
  },
  {
    slug: "hauz-khas-enclave",
    name: "Hauz Khas Enclave",
    region: "south-delhi",
    city: "Delhi",
    published: true,
    priority: 4,
    tagline: "A planned residential enclave next to Hauz Khas.",
    summary:
      "Hauz Khas Enclave is a planned residential colony beside Hauz Khas in South Delhi, made up mainly of builder floors and independent houses on quiet internal streets, a short drive from the Hauz Khas metro interchange.",
    intro: [
      "Hauz Khas Enclave offers the Hauz Khas location in a more purely residential setting. Its internal roads and parks keep through-traffic low, while Aurobindo Marg, Outer Ring Road and the Hauz Khas metro interchange are close at hand.",
      "Property is a mix of builder floors and independent houses, with many plots redeveloped in recent years. Because floors in the same building can be sold separately, understanding exactly what each floor includes is essential.",
    ],
    highlights: [
      { title: "Residential feel", body: "Quiet internal streets and parks, away from the busier market areas." },
      { title: "Access", body: "Close to Aurobindo Marg, Outer Ring Road and the Hauz Khas metro interchange." },
      { title: "Housing stock", body: "Builder floors and independent houses on individual plots." },
    ],
    propertyMix: ["builder-floor", "independent-house"],
    checks: [
      "What each floor includes: roof rights, basement use, parking slot and share in common areas.",
      "Sanctioned plan, completion certificate and any deviations from the plan.",
      "Title chain, especially where a plot was redeveloped through a builder collaboration.",
    ],
    sellerNote:
      "We prepare an accurate fact sheet for your floor — including parking, roof rights and approvals — so serious buyers can move quickly and negotiations stay on firm ground.",
    nearby: ["hauz-khas", "green-park", "panchsheel-park", "malviya-nagar"],
    faqs: [
      {
        q: "What should I know about collaboration-built floors in Hauz Khas Enclave?",
        a: "Many floors were built under owner–builder collaboration agreements. Check that the collaboration agreement, the builder's share and the title for your specific floor are clear, and that the floor has a completion certificate.",
      },
      {
        q: "Which metro station is closest to Hauz Khas Enclave?",
        a: "The Hauz Khas station, an interchange between the Yellow and Magenta Lines, is the main metro option nearby.",
      },
    ],
    seoTitle: "Hauz Khas Enclave Property — Floors & Houses",
    seoDescription:
      "Buy, sell or rent builder floors and independent houses in Hauz Khas Enclave, South Delhi, with clear guidance on approvals, roof rights and parking.",
  },
  {
    slug: "safdarjung-enclave",
    name: "Safdarjung Enclave",
    region: "south-delhi",
    city: "Delhi",
    published: true,
    priority: 5,
    tagline: "A large, well-established colony between Ring Road and the Deer Park.",
    summary:
      "Safdarjung Enclave is a large South Delhi colony near Ring Road, Bhikaji Cama Place and the Deer Park, with several markets including the one around Kamal Cinema. It offers builder floors and houses across many blocks, suiting a wide range of budgets.",
    intro: [
      "Safdarjung Enclave is one of the larger colonies in South Delhi, spread across multiple blocks with their own parks and local markets. Its position near Ring Road and Bhikaji Cama Place makes it practical for commuting, and the Deer Park and Hauz Khas are within easy reach.",
      "Because the colony is large, there is real variation between blocks — in plot sizes, road widths and the age of buildings. That makes it a good place to find options across budgets, and a place where block-level knowledge pays off.",
    ],
    highlights: [
      { title: "Scale and choice", body: "Many blocks, each with its own character, offering options across budgets." },
      { title: "Connectivity", body: "Close to Ring Road, Bhikaji Cama Place and Aurobindo Marg." },
      { title: "Green space", body: "The Deer Park and Hauz Khas district park are nearby." },
    ],
    propertyMix: ["builder-floor", "independent-house", "commercial-retail"],
    checks: [
      "Block-level differences — road width, plot size and proximity to the main roads or markets.",
      "Building age and structural condition for older floors.",
      "Sanctioned plan, completion certificate and parking allocation.",
    ],
    sellerNote:
      "With so many blocks, buyers compare widely. We help you price against genuinely comparable floors in your block and present the features that set yours apart.",
    nearby: ["green-park", "hauz-khas", "green-park-extension", "gulmohar-park"],
    faqs: [
      {
        q: "Is Safdarjung Enclave a good place to buy a builder floor?",
        a: "It offers a wide choice of builder floors across many blocks and budgets. The best option depends on the block, the building's age and approvals, and how you commute — we help you compare these side by side.",
      },
      {
        q: "Which areas are close to Safdarjung Enclave?",
        a: "Green Park, Hauz Khas, Green Park Extension and Bhikaji Cama Place are all close by.",
      },
    ],
    seoTitle: "Safdarjung Enclave Property — Buy, Sell & Rent",
    seoDescription:
      "Builder floors and houses in Safdarjung Enclave, South Delhi. Block-level guidance on buying, selling and renting from Om Sai Associates.",
  },
  {
    slug: "gulmohar-park",
    name: "Gulmohar Park",
    region: "south-delhi",
    city: "Delhi",
    published: true,
    priority: 6,
    tagline: "A small, quiet colony that rarely sees properties change hands.",
    summary:
      "Gulmohar Park is a small, quiet residential colony in South Delhi, originally developed through a housing co-operative. Homes here — independent houses and builder floors — change hands infrequently, so opportunities usually come through local relationships.",
    intro: [
      "Gulmohar Park is compact and residential, with leafy streets and a strong neighbourhood character. Its size means few properties come up at any time, and many sales happen without a public listing.",
      "If Gulmohar Park is on your shortlist, the most effective approach is to share a clear brief early. We keep track of owners' plans in the area and can let you know when a suitable floor or house may become available.",
    ],
    highlights: [
      { title: "Limited supply", body: "A small colony where homes come to market infrequently." },
      { title: "Character", body: "Quiet, leafy and residential." },
      { title: "Location", body: "Close to Green Park, Gautam Nagar and the Aurobindo Marg corridor." },
    ],
    propertyMix: ["independent-house", "builder-floor"],
    checks: [
      "Whether the property is freehold and any co-operative society procedures that still apply to a transfer.",
      "Sanctioned plan and completion certificate for rebuilt floors.",
      "Title chain going back to the original allotment.",
    ],
    sellerNote:
      "In a colony with little supply, discretion and qualified buyers matter. We can market your home privately to vetted buyers before — or instead of — a public listing.",
    nearby: ["green-park", "green-park-extension", "safdarjung-enclave", "hauz-khas"],
    faqs: [
      {
        q: "Why are there so few listings in Gulmohar Park?",
        a: "The colony is small and owners tend to stay for many years, so few homes are sold at any time. Many sales happen privately, which is why sharing your requirement with a local consultant helps.",
      },
      {
        q: "Can you sell my Gulmohar Park home privately?",
        a: "Yes. We can present your property only to pre-qualified buyers, without a public listing, if you prefer discretion.",
      },
    ],
    seoTitle: "Gulmohar Park Property — Houses & Floors",
    seoDescription:
      "Independent houses and builder floors in Gulmohar Park, South Delhi. Discreet buying and selling with Om Sai Associates.",
  },
  {
    slug: "panchsheel-park",
    name: "Panchsheel Park",
    region: "south-delhi",
    city: "Delhi",
    published: true,
    priority: 7,
    tagline: "Generous plots and independent homes near Outer Ring Road.",
    summary:
      "Panchsheel Park is a premium South Delhi colony near Outer Ring Road, known for independent houses and builder floors on relatively large plots. The Panchsheel Park station on the Magenta Line serves the area.",
    intro: [
      "Panchsheel Park is valued for its larger plots, wide internal roads and green surroundings. Independent houses and spacious builder floors make up most of the housing, which draws families who want more room without leaving South Delhi.",
      "Its position near Outer Ring Road, with the Panchsheel Park metro station on the Magenta Line, connects it well with Hauz Khas, Greater Kailash, Nehru Place and Gurugram-bound routes.",
    ],
    highlights: [
      { title: "Space", body: "Larger plots, wider roads and generous floor plates by South Delhi standards." },
      { title: "Connectivity", body: "Outer Ring Road and the Panchsheel Park station on the Magenta Line." },
      { title: "Housing stock", body: "Independent houses and large-format builder floors." },
    ],
    propertyMix: ["independent-house", "builder-floor", "plot"],
    checks: [
      "Plot size and permissible construction if you plan to rebuild.",
      "Approvals and completion certificate for newer builder floors.",
      "Servant quarters, basement use and parking — often significant in larger homes.",
    ],
    sellerNote:
      "Larger homes attract a smaller pool of serious buyers. We qualify buyers carefully and present the full picture — plot, approvals and specification — so the right buyer recognises the value.",
    nearby: ["hauz-khas-enclave", "greater-kailash", "malviya-nagar", "hauz-khas"],
    faqs: [
      {
        q: "Which metro station serves Panchsheel Park?",
        a: "Panchsheel Park has a station on the Delhi Metro Magenta Line.",
      },
      {
        q: "Is Panchsheel Park good for independent houses?",
        a: "Yes — it is one of the South Delhi colonies best known for independent houses on larger plots, though few come to market at any one time.",
      },
    ],
    seoTitle: "Panchsheel Park Property — Independent Houses & Floors",
    seoDescription:
      "Independent houses, large builder floors and plots in Panchsheel Park, South Delhi. Buy, sell or rent with Om Sai Associates.",
  },
  {
    slug: "greater-kailash",
    name: "Greater Kailash",
    region: "south-delhi",
    city: "Delhi",
    published: true,
    priority: 8,
    tagline: "GK I and GK II — South Delhi's best-known builder-floor neighbourhoods.",
    summary:
      "Greater Kailash (GK I and GK II) is a large South Delhi residential area known for builder floors, the M-Block markets and the Greater Kailash station on the Magenta Line. It offers one of the deepest choices of modern floors in the city.",
    intro: [
      "Greater Kailash is split into GK I and GK II, each with its own blocks, parks and famous M-Block market. Extensive redevelopment over the past two decades has made it one of the best places in Delhi to compare modern builder floors side by side.",
      "That depth of choice is a benefit and a challenge: specifications, builders and approvals vary widely. We help you look past the finishes to the fundamentals — the sanctioned plan, the builder's record, parking and the floor's real carpet area.",
    ],
    highlights: [
      { title: "Choice", body: "A large stock of builder floors across GK I and GK II, from new rebuilds to older buildings." },
      { title: "Markets", body: "M-Block markets in both GK I and GK II, plus neighbourhood shopping in each block." },
      { title: "Metro", body: "The Greater Kailash station on the Magenta Line, with Kailash Colony on the Violet Line nearby." },
    ],
    propertyMix: ["builder-floor", "independent-house", "commercial-retail", "commercial-office"],
    checks: [
      "The builder's track record and whether the floor has a completion certificate.",
      "Carpet area versus the quoted super area.",
      "Parking slot, lift maintenance arrangements and roof rights.",
      "Commercial use rules if you are considering a floor on a mixed-use road.",
    ],
    sellerNote:
      "GK buyers compare many floors quickly. We help you stand out with accurate details, good presentation and buyers who are ready to transact.",
    nearby: ["panchsheel-park", "defence-colony", "south-extension", "malviya-nagar"],
    faqs: [
      {
        q: "What is the difference between GK I and GK II?",
        a: "Both are established parts of Greater Kailash with builder floors, parks and their own M-Block market. Buyers usually choose based on the specific block, the building and their daily routes rather than GK I versus GK II alone.",
      },
      {
        q: "Which metro station is in Greater Kailash?",
        a: "The Greater Kailash station on the Magenta Line serves the area, and Kailash Colony station on the Violet Line is close by.",
      },
      {
        q: "How do I compare builder floors in Greater Kailash?",
        a: "Compare carpet area, approvals and completion certificate, parking, lift, the builder's record and the floor's position in the building. We prepare side-by-side comparisons for clients.",
      },
    ],
    seoTitle: "Greater Kailash (GK) Property — Builder Floors for Sale & Rent",
    seoDescription:
      "Builder floors and houses in GK I and GK II, South Delhi. Compare floors on approvals, area and builder record with Om Sai Associates.",
  },
  {
    slug: "defence-colony",
    name: "Defence Colony",
    region: "south-delhi",
    city: "Delhi",
    published: true,
    priority: 9,
    tagline: "A central, well-planned colony with a famous market.",
    summary:
      "Defence Colony is a well-planned South Delhi colony near Lajpat Nagar and the Ring Road, originally developed for armed-forces officers. It is known for its market, builder floors and independent houses, and is served by the Lajpat Nagar and Moolchand metro stations.",
    intro: [
      "Defence Colony's central position — close to Lajpat Nagar, the Ring Road and routes towards central Delhi — has made it one of South Delhi's most consistently sought-after addresses. Its market is a well-known dining and shopping destination.",
      "Housing is mostly builder floors and independent houses on planned blocks. As with any established colony, the age and approvals of each building vary, so careful comparison matters.",
    ],
    highlights: [
      { title: "Central location", body: "Close to Lajpat Nagar, the Ring Road and central Delhi." },
      { title: "Metro", body: "Lajpat Nagar (Violet and Pink Lines) and Moolchand (Violet Line) stations are nearby." },
      { title: "Housing stock", body: "Builder floors and independent houses on planned blocks." },
    ],
    propertyMix: ["builder-floor", "independent-house", "commercial-retail"],
    checks: [
      "Approvals and completion certificate for the floor.",
      "Freehold status and title chain.",
      "Parking and access — especially for homes near the busier market roads.",
    ],
    sellerNote:
      "Defence Colony attracts buyers who know exactly what they want. We make sure your floor is described accurately and reaches buyers who are ready to move.",
    nearby: ["south-extension", "greater-kailash", "new-friends-colony"],
    faqs: [
      {
        q: "Which metro stations are near Defence Colony?",
        a: "Lajpat Nagar (an interchange on the Violet and Pink Lines) and Moolchand (Violet Line) are the closest stations.",
      },
      {
        q: "What kind of homes are available in Defence Colony?",
        a: "Mostly builder floors and independent houses. Availability at any time is limited, so sharing your requirement early helps.",
      },
    ],
    seoTitle: "Defence Colony Property — Floors & Houses for Sale and Rent",
    seoDescription:
      "Buy, sell or rent builder floors and independent houses in Defence Colony, South Delhi, with consultancy-led guidance from Om Sai Associates.",
  },
  {
    slug: "south-extension",
    name: "South Extension",
    region: "south-delhi",
    city: "Delhi",
    published: true,
    priority: 10,
    tagline: "Homes behind one of Delhi's best-known shopping streets.",
    summary:
      "South Extension (Parts I and II) is a central South Delhi neighbourhood on the Ring Road, known for its shopping markets and served by the South Extension station on the Pink Line. It offers builder floors in the residential blocks and retail space on the market roads.",
    intro: [
      "South Extension is defined by its markets — among Delhi's best-known retail streets — with residential blocks just behind them. For residents, that means convenience and connectivity; for investors and businesses, it means some of the most visible retail frontage in South Delhi.",
      "The residential blocks are mainly builder floors. On the commercial side, shop and showroom space along the market roads is tightly held and moves through relationships as much as listings.",
    ],
    highlights: [
      { title: "Retail destination", body: "South Extension Parts I and II markets on the Ring Road." },
      { title: "Metro", body: "South Extension station on the Pink Line." },
      { title: "Mixed opportunities", body: "Builder floors in residential blocks; showrooms and shops on the market roads." },
    ],
    propertyMix: ["builder-floor", "commercial-retail", "commercial-showroom", "commercial-office"],
    checks: [
      "For commercial space: permitted use, conversion charges and whether the floor can be used for your business.",
      "For homes: traffic and parking near the market roads, approvals and completion certificate.",
      "For leases: lock-in period, escalation and maintenance terms.",
    ],
    sellerNote:
      "Whether residential or retail, we qualify buyers and tenants carefully and set out the terms in writing early, so there are no surprises at closing.",
    nearby: ["defence-colony", "greater-kailash", "green-park"],
    faqs: [
      {
        q: "Can I lease a showroom in South Extension?",
        a: "Showroom and shop space on the market roads does become available, often privately. Share your size, frontage and budget requirement and we will tell you what is realistically available.",
      },
      {
        q: "Which metro station serves South Extension?",
        a: "South Extension has a station on the Delhi Metro Pink Line.",
      },
    ],
    seoTitle: "South Extension Property — Floors, Shops & Showrooms",
    seoDescription:
      "Builder floors, shops and showrooms in South Extension I and II, Delhi. Buy, sell, rent or lease with Om Sai Associates.",
  },
  {
    slug: "malviya-nagar",
    name: "Malviya Nagar",
    region: "south-delhi",
    city: "Delhi",
    published: true,
    priority: 11,
    tagline: "Practical South Delhi living with a metro station and busy markets.",
    summary:
      "Malviya Nagar is a well-connected South Delhi neighbourhood near Saket, with its own station on the Yellow Line and active local markets. It offers builder floors and older homes across a wider range of budgets than the colonies around it.",
    intro: [
      "Malviya Nagar is a practical choice for buyers and tenants who want a South Delhi address with good connectivity and everyday convenience. The Malviya Nagar metro station on the Yellow Line, the local markets and the nearby Saket district centre cover most daily needs.",
      "Housing is a mix of builder floors and older homes. Its range of budgets makes it a useful option for first-time buyers in South Delhi and for tenants who want to stay close to Saket, Hauz Khas and the Yellow Line.",
    ],
    highlights: [
      { title: "Metro", body: "Malviya Nagar station on the Yellow Line." },
      { title: "Convenience", body: "Busy local markets, with Saket's malls and hospitals nearby." },
      { title: "Range", body: "Builder floors and older homes across a wide span of budgets." },
    ],
    propertyMix: ["builder-floor", "independent-house", "apartment", "commercial-retail"],
    checks: [
      "Building age, structural condition and approvals.",
      "Road width and parking — they vary considerably between blocks.",
      "Whether the plot is in a regularised area and what that means for documentation.",
    ],
    sellerNote:
      "We help you price realistically against comparable homes in your part of Malviya Nagar and bring buyers who have already seen what the area offers.",
    nearby: ["saket", "hauz-khas", "panchsheel-park", "hauz-khas-enclave"],
    faqs: [
      {
        q: "Is Malviya Nagar a good place to rent in South Delhi?",
        a: "Many tenants choose Malviya Nagar for its metro station, markets and closeness to Saket. Check parking, the building's condition and maintenance terms before you sign.",
      },
      {
        q: "Which metro station serves Malviya Nagar?",
        a: "Malviya Nagar has its own station on the Yellow Line.",
      },
    ],
    seoTitle: "Malviya Nagar Property — Floors & Homes for Sale and Rent",
    seoDescription:
      "Builder floors and homes in Malviya Nagar, South Delhi. Buy, sell or rent with practical, local guidance from Om Sai Associates.",
  },
  {
    slug: "saket",
    name: "Saket",
    region: "south-delhi",
    city: "Delhi",
    published: true,
    priority: 12,
    tagline: "Malls, hospitals and the Yellow Line on the doorstep.",
    summary:
      "Saket is a South Delhi neighbourhood around the Saket district centre — home to major malls and hospitals — with its own station on the Yellow Line. It offers DDA and society flats alongside builder floors.",
    intro: [
      "Saket's district centre, with its malls, cinemas and offices, along with major hospitals and the Saket metro station on the Yellow Line, makes it one of the most self-sufficient neighbourhoods in South Delhi.",
      "Unlike the purely plotted colonies nearby, Saket includes a significant number of DDA and group-housing flats as well as builder floors, which widens the choice for buyers and tenants.",
    ],
    highlights: [
      { title: "District centre", body: "Major malls, cinemas, offices and hospitals in and around the Saket district centre." },
      { title: "Metro", body: "Saket station on the Yellow Line." },
      { title: "Housing mix", body: "DDA and society flats as well as builder floors." },
    ],
    propertyMix: ["apartment", "builder-floor", "commercial-office", "commercial-retail"],
    checks: [
      "For DDA flats: freehold conversion status and the chain of documents.",
      "For society flats: society transfer process, dues and parking allotment.",
      "For builder floors: approvals, completion certificate and parking.",
    ],
    sellerNote:
      "Saket buyers come from both the flat and builder-floor markets. We help you reach the right audience and prepare the documents each expects to see.",
    nearby: ["malviya-nagar", "hauz-khas", "vasant-kunj"],
    faqs: [
      {
        q: "What should I check when buying a DDA flat in Saket?",
        a: "Confirm whether the flat has been converted to freehold, check the chain of sale documents from the original allotment, and verify that there are no outstanding dues.",
      },
      {
        q: "Which metro station serves Saket?",
        a: "Saket has its own station on the Delhi Metro Yellow Line.",
      },
    ],
    seoTitle: "Saket Property — Flats & Builder Floors for Sale and Rent",
    seoDescription:
      "DDA flats, society apartments and builder floors in Saket, South Delhi. Buy, sell or rent with Om Sai Associates.",
  },
  {
    slug: "vasant-vihar",
    name: "Vasant Vihar",
    region: "south-delhi",
    city: "Delhi",
    published: true,
    priority: 13,
    tagline: "A premium, diplomatic-quarter address with easy airport access.",
    summary:
      "Vasant Vihar is a premium South-West Delhi colony known for independent houses, spacious builder floors, embassies and diplomatic residences, and the Basant Lok market. It has a station on the Magenta Line and convenient access to the airport.",
    intro: [
      "Vasant Vihar is one of Delhi's most established premium colonies, with a strong presence of embassies, diplomatic residences and international organisations. Its location between the city and the airport makes it practical for frequent travellers.",
      "Housing is mainly independent houses and large builder floors. The rental market regularly includes corporate and diplomatic leases, where lease documentation and property condition are scrutinised closely.",
    ],
    highlights: [
      { title: "Premium address", body: "Embassies, diplomatic residences and spacious homes." },
      { title: "Access", body: "Vasant Vihar station on the Magenta Line and convenient routes to the airport." },
      { title: "Leasing", body: "Corporate and diplomatic lease enquiries are part of the local rental market." },
    ],
    propertyMix: ["independent-house", "builder-floor"],
    checks: [
      "For corporate leases: the lease structure, lock-in, escalation and who handles maintenance.",
      "Approvals and completion certificate for newer builder floors.",
      "Condition of services in older independent houses.",
    ],
    sellerNote:
      "Whether you are selling or leasing to a corporate tenant, presentation and paperwork matter. We prepare both properly and negotiate terms in writing.",
    nearby: ["vasant-kunj", "safdarjung-enclave", "hauz-khas"],
    faqs: [
      {
        q: "Can you help lease my Vasant Vihar home to a company or embassy?",
        a: "Yes. We handle corporate lease enquiries, help you prepare the property and documents, and coordinate the lease terms with the tenant's team.",
      },
      {
        q: "Which metro station serves Vasant Vihar?",
        a: "Vasant Vihar has a station on the Delhi Metro Magenta Line.",
      },
    ],
    seoTitle: "Vasant Vihar Property — Houses & Floors for Sale and Lease",
    seoDescription:
      "Independent houses and builder floors in Vasant Vihar, Delhi — for sale, rent and corporate lease. Consultancy-led service from Om Sai Associates.",
  },
  {
    slug: "vasant-kunj",
    name: "Vasant Kunj",
    region: "south-delhi",
    city: "Delhi",
    published: true,
    priority: 14,
    tagline: "Spacious DDA flats and green surroundings near the Gurugram border.",
    summary:
      "Vasant Kunj is a large South-West Delhi residential area of DDA flats and group housing, with shopping malls and easy access to the airport and Gurugram. It suits families who want apartment living with space and greenery.",
    intro: [
      "Vasant Kunj is organised into sectors and pockets of DDA flats and group-housing societies, with plenty of green space and a cluster of shopping malls. Its position between Delhi and Gurugram is useful for households with commutes in both directions.",
      "Most homes are apartments, so the key checks are different from the plotted colonies: freehold conversion, society or RWA arrangements, and parking allotment.",
    ],
    highlights: [
      { title: "Apartment living", body: "DDA flats and group housing with green surroundings." },
      { title: "Shopping", body: "A cluster of malls within Vasant Kunj." },
      { title: "Access", body: "Convenient for the airport and for commuting to Gurugram." },
    ],
    propertyMix: ["apartment", "commercial-retail"],
    checks: [
      "Freehold conversion status and complete chain of documents for DDA flats.",
      "Parking allotment and any society or RWA charges.",
      "Building maintenance, water supply and lift condition.",
    ],
    sellerNote:
      "Buyers in Vasant Kunj compare flats pocket by pocket. We present your flat with complete documents ready, which shortens the time from offer to registration.",
    nearby: ["vasant-vihar", "saket"],
    faqs: [
      {
        q: "Are Vasant Kunj DDA flats freehold?",
        a: "Many DDA flats have been converted from leasehold to freehold, but not all. Always confirm conversion status and the conveyance deed before buying.",
      },
      {
        q: "Is Vasant Kunj convenient for Gurugram?",
        a: "Yes — its location on the south-west side of Delhi makes it a practical base for households commuting to Gurugram as well as within Delhi.",
      },
    ],
    seoTitle: "Vasant Kunj Property — DDA Flats & Apartments",
    seoDescription:
      "Buy, sell or rent DDA flats and apartments in Vasant Kunj, Delhi. Guidance on freehold conversion, documents and pricing from Om Sai Associates.",
  },
  {
    slug: "new-friends-colony",
    name: "New Friends Colony",
    region: "south-delhi",
    city: "Delhi",
    published: true,
    priority: 15,
    tagline: "A green, established South-East Delhi colony.",
    summary:
      "New Friends Colony is an established South-East Delhi colony off Mathura Road, known for independent houses, builder floors and its community centre market. It offers larger homes in a green, residential setting.",
    intro: [
      "New Friends Colony (NFC) is one of South-East Delhi's best-known residential addresses, with tree-lined roads, independent houses and builder floors. The community centre market is a local landmark for dining and shopping.",
      "Its location near Mathura Road and the Ashram area connects it to central Delhi, Noida and Faridabad-bound routes.",
    ],
    highlights: [
      { title: "Residential character", body: "Green, established streets with independent houses and builder floors." },
      { title: "Community centre", body: "A well-known neighbourhood market for dining and shopping." },
      { title: "Access", body: "Near Mathura Road, with routes to central Delhi and Noida." },
    ],
    propertyMix: ["independent-house", "builder-floor"],
    checks: [
      "Approvals and completion certificate for rebuilt floors.",
      "Plot size and permissible construction for independent houses.",
      "Title chain and freehold status.",
    ],
    sellerNote:
      "We help NFC owners reach qualified buyers and handle visits discreetly, with accurate information prepared in advance.",
    nearby: ["defence-colony", "south-extension", "greater-kailash"],
    faqs: [
      {
        q: "What kind of homes are available in New Friends Colony?",
        a: "Mainly independent houses and builder floors, many on generous plots.",
      },
      {
        q: "Is New Friends Colony convenient for Noida?",
        a: "Its location near Mathura Road and the Ashram area gives reasonable access towards Noida as well as central Delhi.",
      },
    ],
    seoTitle: "New Friends Colony Property — Houses & Floors",
    seoDescription:
      "Independent houses and builder floors in New Friends Colony, Delhi. Buy, sell or rent with Om Sai Associates.",
  },

  // ─────────────────────────── Central Delhi ───────────────────────────
  {
    slug: "golf-links",
    name: "Golf Links",
    region: "central-delhi",
    city: "Delhi",
    published: true,
    priority: 20,
    tagline: "One of Delhi's most exclusive residential addresses.",
    summary:
      "Golf Links is an exclusive central Delhi colony beside the Delhi Golf Club and close to Khan Market, with bungalows and floors that very rarely come to market. Transactions are usually private and relationship-led.",
    intro: [
      "Golf Links sits next to the Delhi Golf Club in the heart of the city, minutes from Khan Market, Lodhi Garden and India Gate. It is among the most exclusive and tightly held residential markets in India.",
      "Homes here seldom appear on public listings. Owners typically prefer discretion, and buyers need a consultant who can approach the right families quietly and verify title, approvals and applicable building controls thoroughly.",
    ],
    highlights: [
      { title: "Location", body: "Next to the Delhi Golf Club, close to Khan Market and Lodhi Garden." },
      { title: "Exclusivity", body: "Very limited supply; most transactions are private." },
      { title: "Diligence", body: "Title history and building controls require careful verification." },
    ],
    propertyMix: ["independent-house", "builder-floor"],
    checks: [
      "Applicable building and heritage controls for the specific plot.",
      "Leasehold or freehold status and any conversion requirements.",
      "Complete title history and family ownership arrangements.",
    ],
    sellerNote:
      "We market Golf Links homes privately to a small number of verified buyers, with confidentiality maintained throughout.",
    nearby: ["jor-bagh", "sunder-nagar"],
    faqs: [
      {
        q: "How do I buy a home in Golf Links?",
        a: "Because few homes are publicly listed, start by sharing a detailed brief with a consultant who can approach owners discreetly. Every opportunity needs careful verification of title and building controls.",
      },
      {
        q: "Can I sell my Golf Links property without a public listing?",
        a: "Yes. We can present your property privately to pre-qualified buyers only.",
      },
    ],
    seoTitle: "Golf Links Delhi Property — Private Sales & Leasing",
    seoDescription:
      "Discreet buying, selling and leasing of homes in Golf Links, central Delhi, with thorough verification of title and building controls.",
  },
  {
    slug: "jor-bagh",
    name: "Jor Bagh",
    region: "central-delhi",
    city: "Delhi",
    published: true,
    priority: 21,
    tagline: "A quiet colony beside Lodhi Garden.",
    summary:
      "Jor Bagh is a small, prestigious central Delhi colony adjoining Lodhi Garden, served by the Jor Bagh station on the Yellow Line. Its homes are tightly held and sought after for their location and greenery.",
    intro: [
      "Jor Bagh adjoins Lodhi Garden, one of Delhi's most loved green spaces, and sits close to Khan Market and the Lodhi Road institutional area. The Jor Bagh station on the Yellow Line adds metro access unusual for such a quiet colony.",
      "Homes come to market infrequently and are often sold privately. Buyers should expect to verify building controls and title carefully.",
    ],
    highlights: [
      { title: "Green setting", body: "Adjoins Lodhi Garden." },
      { title: "Metro", body: "Jor Bagh station on the Yellow Line." },
      { title: "Supply", body: "A small, tightly held colony." },
    ],
    propertyMix: ["independent-house", "builder-floor"],
    checks: [
      "Building controls applicable to the plot.",
      "Leasehold or freehold status.",
      "Title history and any family arrangements.",
    ],
    sellerNote: "We handle Jor Bagh sales and leases discreetly, with buyers and tenants qualified before any visit.",
    nearby: ["golf-links", "sunder-nagar"],
    faqs: [
      {
        q: "Which metro station serves Jor Bagh?",
        a: "Jor Bagh has its own station on the Delhi Metro Yellow Line.",
      },
      {
        q: "Are homes in Jor Bagh available on rent?",
        a: "Occasionally. Rental opportunities are limited and often handled privately, so share your requirement early.",
      },
    ],
    seoTitle: "Jor Bagh Delhi Property — Homes for Sale & Lease",
    seoDescription:
      "Homes for sale and lease in Jor Bagh, central Delhi, beside Lodhi Garden. Discreet, consultancy-led service from Om Sai Associates.",
  },
  {
    slug: "sunder-nagar",
    name: "Sunder Nagar",
    region: "central-delhi",
    city: "Delhi",
    published: true,
    priority: 22,
    tagline: "A central colony near Humayun's Tomb and the National Zoological Park.",
    summary:
      "Sunder Nagar is a premium central Delhi colony near Humayun's Tomb and the National Zoological Park, known for its market of art, antiques and jewellery. Its bungalows and floors are tightly held.",
    intro: [
      "Sunder Nagar's location near Humayun's Tomb, the National Zoological Park and Mathura Road gives it a calm, green setting within minutes of central Delhi. Its market is known for art, antiques and fine jewellery.",
      "Like other central Delhi colonies, supply is limited and most sales are private. Careful verification of building controls and title is essential.",
    ],
    highlights: [
      { title: "Heritage surroundings", body: "Near Humayun's Tomb and the National Zoological Park." },
      { title: "Market", body: "Known for art, antiques and jewellery." },
      { title: "Supply", body: "Limited, mostly private transactions." },
    ],
    propertyMix: ["independent-house", "builder-floor"],
    checks: [
      "Heritage and building controls applicable to the plot.",
      "Leasehold or freehold status.",
      "Title history.",
    ],
    sellerNote: "We present Sunder Nagar homes privately to verified buyers and coordinate the process discreetly.",
    nearby: ["golf-links", "jor-bagh", "new-friends-colony"],
    faqs: [
      {
        q: "Is Sunder Nagar close to central Delhi?",
        a: "Yes — it is near Mathura Road, Humayun's Tomb and the National Zoological Park, a short drive from central Delhi.",
      },
      {
        q: "Are there building restrictions in Sunder Nagar?",
        a: "Its proximity to protected heritage sites can bring additional building controls. Confirm what applies to the specific plot before buying with rebuild plans.",
      },
    ],
    seoTitle: "Sunder Nagar Delhi Property — Homes for Sale & Lease",
    seoDescription:
      "Homes in Sunder Nagar, central Delhi, near Humayun's Tomb. Private sales and leasing with Om Sai Associates.",
  },

  // ───────────────────────────── West Delhi ─────────────────────────────
  {
    slug: "punjabi-bagh",
    name: "Punjabi Bagh",
    region: "west-delhi",
    city: "Delhi",
    published: true,
    priority: 30,
    tagline: "West Delhi's address for large plots and independent houses.",
    summary:
      "Punjabi Bagh is a premium West Delhi colony known for independent houses (kothis) on large plots, wide roads and its clubs, with metro stations on the Green and Pink Lines nearby.",
    intro: [
      "Punjabi Bagh is one of West Delhi's most prestigious residential areas, with large plots, wide roads and many independent houses. It has long been a preferred address for business families in West Delhi.",
      "Alongside independent houses, redevelopment has added builder floors. Metro access is available through the Punjabi Bagh (Green Line) and Punjabi Bagh West (Pink Line) stations.",
    ],
    highlights: [
      { title: "Large plots", body: "Independent houses on generous plots with wide roads." },
      { title: "Metro", body: "Punjabi Bagh (Green Line) and Punjabi Bagh West (Pink Line) stations." },
      { title: "Housing stock", body: "Kothis, builder floors and redevelopment opportunities." },
    ],
    propertyMix: ["independent-house", "builder-floor", "plot"],
    checks: [
      "Plot size, permissible construction and approvals for redevelopment.",
      "Title chain and freehold status.",
      "For builder floors: completion certificate and parking allocation.",
    ],
    sellerNote:
      "Large homes need the right buyer. We qualify buyers carefully and can also explore redevelopment collaboration options for owners.",
    nearby: ["rajouri-garden"],
    faqs: [
      {
        q: "Which metro stations serve Punjabi Bagh?",
        a: "Punjabi Bagh station is on the Green Line and Punjabi Bagh West is on the Pink Line.",
      },
      {
        q: "Can I redevelop my Punjabi Bagh house into floors?",
        a: "Many owners do, either on their own or through a collaboration with a builder. The plot size, approvals and the collaboration terms decide whether it makes sense — we can help you evaluate the options.",
      },
    ],
    seoTitle: "Punjabi Bagh Property — Kothis & Builder Floors",
    seoDescription:
      "Independent houses, builder floors and plots in Punjabi Bagh, West Delhi. Buy, sell or redevelop with Om Sai Associates.",
  },
  {
    slug: "rajouri-garden",
    name: "Rajouri Garden",
    region: "west-delhi",
    city: "Delhi",
    published: true,
    priority: 31,
    tagline: "Builder floors beside one of West Delhi's busiest markets.",
    summary:
      "Rajouri Garden is a well-connected West Delhi neighbourhood known for its markets and builder floors, served by the Rajouri Garden metro interchange on the Blue and Pink Lines.",
    intro: [
      "Rajouri Garden combines residential blocks of builder floors with one of West Delhi's busiest shopping districts. The Rajouri Garden metro station is an interchange between the Blue and Pink Lines, connecting it to central Delhi, Dwarka and the Ring Road corridor.",
      "Its markets also make it an active area for retail and commercial leasing.",
    ],
    highlights: [
      { title: "Metro interchange", body: "Rajouri Garden station on the Blue and Pink Lines." },
      { title: "Markets", body: "A major West Delhi shopping district." },
      { title: "Housing stock", body: "Mainly builder floors." },
    ],
    propertyMix: ["builder-floor", "commercial-retail", "commercial-showroom"],
    checks: [
      "Approvals and completion certificate for the floor.",
      "Parking and traffic near the market roads.",
      "For commercial space: permitted use and lease terms.",
    ],
    sellerNote: "We help Rajouri Garden owners price realistically and reach buyers and tenants who are ready to move.",
    nearby: ["punjabi-bagh", "dwarka"],
    faqs: [
      {
        q: "Which metro lines serve Rajouri Garden?",
        a: "Rajouri Garden station is an interchange between the Blue Line and the Pink Line.",
      },
      {
        q: "Is Rajouri Garden good for commercial leasing?",
        a: "Its markets make it an active retail area. Share your size and frontage requirement and we will advise on availability.",
      },
    ],
    seoTitle: "Rajouri Garden Property — Builder Floors & Shops",
    seoDescription:
      "Builder floors, shops and showrooms in Rajouri Garden, West Delhi. Buy, sell, rent or lease with Om Sai Associates.",
  },
  {
    slug: "dwarka",
    name: "Dwarka",
    region: "west-delhi",
    city: "Delhi",
    published: true,
    priority: 32,
    tagline: "A planned sub-city of group-housing societies near the airport.",
    summary:
      "Dwarka is a planned sub-city in South-West Delhi made up of numbered sectors with co-operative group-housing societies and DDA flats. It is served by multiple Blue Line metro stations and the Airport Express Line, and is close to the airport.",
    intro: [
      "Dwarka was planned as a self-contained sub-city, with sectors of co-operative group-housing societies, DDA flats, markets, schools and parks. The Blue Line runs through it with several stations, and the Airport Express Line connects Dwarka Sector 21 to the airport and New Delhi station.",
      "The Dwarka Expressway links the sub-city to Gurugram, and the international convention and exhibition centre in Sector 25 has added a new commercial focus.",
    ],
    highlights: [
      { title: "Planned sectors", body: "Group-housing societies and DDA flats with parks and markets." },
      { title: "Metro", body: "Multiple Blue Line stations and the Airport Express Line at Sector 21." },
      { title: "Airport and Gurugram", body: "Close to the airport, with the Dwarka Expressway towards Gurugram." },
    ],
    propertyMix: ["apartment", "commercial-office", "commercial-retail"],
    checks: [
      "Society registration, transfer process and no-objection certificate for co-operative flats.",
      "Freehold conversion status.",
      "Society dues, parking allotment and maintenance arrangements.",
    ],
    sellerNote:
      "Dwarka buyers compare societies closely. We prepare the society documents in advance and help you price against comparable flats in your sector.",
    nearby: ["rajouri-garden", "dwarka-expressway"],
    faqs: [
      {
        q: "How does buying a flat in a Dwarka co-operative society work?",
        a: "The sale involves the society's transfer of membership as well as the sale documents. Check the society's registration, obtain its no-objection certificate, confirm freehold conversion status and clear any dues before registration.",
      },
      {
        q: "Which metro lines serve Dwarka?",
        a: "Dwarka is served by several stations on the Blue Line, and the Airport Express Line connects at Dwarka Sector 21.",
      },
    ],
    seoTitle: "Dwarka Delhi Property — Society Flats for Sale & Rent",
    seoDescription:
      "Co-operative society flats and DDA apartments in Dwarka, Delhi. Buy, sell or rent with guidance on society transfers from Om Sai Associates.",
  },

  // ─────────────────────────────── Gurugram ───────────────────────────────
  {
    slug: "golf-course-road",
    name: "Golf Course Road",
    region: "gurugram",
    city: "Gurugram",
    published: true,
    priority: 40,
    tagline: "Gurugram's premier corridor for luxury high-rise living.",
    summary:
      "Golf Course Road is Gurugram's premier residential corridor, lined with luxury high-rise condominiums and served by the Rapid Metro. It suits buyers and tenants looking for large apartments with full-service amenities.",
    intro: [
      "Golf Course Road runs through the heart of Gurugram's premium belt, from the DLF Phases towards the newer sectors further south. It is lined with luxury condominiums, offices and the golf courses that gave it its name, and the Rapid Metro runs along it.",
      "Apartments here range from large luxury units to penthouses, usually in gated developments with clubhouses and full-time security. The differences between projects — developer, age, maintenance and specification — matter a great deal.",
    ],
    highlights: [
      { title: "Luxury condominiums", body: "Large apartments and penthouses in gated, amenity-rich projects." },
      { title: "Rapid Metro", body: "Runs along the road, connecting to the Yellow Line at Sikanderpur." },
      { title: "Work nearby", body: "Close to Cyber City, MG Road and major office corridors." },
    ],
    propertyMix: ["apartment", "penthouse", "commercial-office"],
    checks: [
      "The occupation certificate for the tower and the conveyance deed status.",
      "Monthly maintenance charges and any pending dues.",
      "Actual carpet area versus super area.",
      "The developer's maintenance record in the project.",
    ],
    sellerNote:
      "Buyers on Golf Course Road compare projects carefully. We present your apartment's specific advantages — tower, floor, view and condition — to qualified buyers.",
    nearby: ["dlf-phases", "golf-course-extension-road", "cyber-city"],
    faqs: [
      {
        q: "Is there metro access on Golf Course Road?",
        a: "Yes. The Rapid Metro runs along Golf Course Road and connects with the Delhi Metro Yellow Line at Sikanderpur.",
      },
      {
        q: "What should I check when buying a luxury apartment on Golf Course Road?",
        a: "Check the tower's occupation certificate, conveyance deed status, carpet area, maintenance charges and dues, and the developer's maintenance record.",
      },
    ],
    seoTitle: "Golf Course Road Gurgaon — Luxury Apartments for Sale & Rent",
    seoDescription:
      "Luxury apartments and penthouses on Golf Course Road, Gurugram. Buy, sell or rent with consultancy-led guidance from Om Sai Associates.",
  },
  {
    slug: "dlf-phases",
    name: "DLF City Phases 1–5",
    region: "gurugram",
    city: "Gurugram",
    published: true,
    priority: 41,
    tagline: "Gurugram's original plotted township.",
    summary:
      "DLF City Phases 1 to 5 form Gurugram's original township, with plotted homes and builder floors in Phases 1–4, condominiums in Phase 5, and amenities such as Galleria Market and CyberHub nearby.",
    intro: [
      "The DLF Phases were among the first planned residential areas in Gurugram. Phases 1 to 4 are largely plotted, with independent houses and builder floors, while Phase 5 is dominated by high-rise condominiums along Golf Course Road.",
      "Established markets such as Galleria in Phase 4, CyberHub and the offices of Cyber City make the area convenient for those who live and work in Gurugram.",
    ],
    highlights: [
      { title: "Plotted homes", body: "Independent houses and builder floors in Phases 1–4." },
      { title: "Condominiums", body: "High-rise projects in Phase 5." },
      { title: "Amenities", body: "Galleria Market, CyberHub and Cyber City close by." },
    ],
    propertyMix: ["builder-floor", "independent-house", "apartment", "plot"],
    checks: [
      "For builder floors: approvals, occupation certificate and the registration of the specific floor.",
      "For plots: permissible floors and construction rules.",
      "Parking and maintenance arrangements.",
    ],
    sellerNote: "We help DLF Phase owners reach buyers who understand the difference between phases and formats.",
    nearby: ["golf-course-road", "cyber-city", "sohna-road"],
    faqs: [
      {
        q: "What is the difference between the DLF Phases?",
        a: "Phases 1 to 4 are mainly plotted, with independent houses and builder floors, while Phase 5 is largely high-rise condominiums along Golf Course Road.",
      },
      {
        q: "Are builder floors in DLF Phases independently registered?",
        a: "Floors are generally sold and registered as independent units. Confirm the registration and approvals for the specific floor before buying.",
      },
    ],
    seoTitle: "DLF Phase 1–5 Gurgaon Property — Floors, Houses & Apartments",
    seoDescription:
      "Builder floors, independent houses and apartments in DLF City Phases 1–5, Gurugram. Buy, sell or rent with Om Sai Associates.",
  },
  {
    slug: "golf-course-extension-road",
    name: "Golf Course Extension Road",
    region: "gurugram",
    city: "Gurugram",
    published: true,
    priority: 42,
    tagline: "Newer premium projects south of Golf Course Road.",
    summary:
      "Golf Course Extension Road is a corridor of newer premium residential projects in Gurugram, extending south from Golf Course Road towards Sohna Road. It offers ready-to-move and under-construction apartments.",
    intro: [
      "Golf Course Extension Road extends Gurugram's premium belt into newer sectors, with a large number of high-rise residential projects. Buyers can choose between completed towers and projects still under construction.",
      "With so many developers active, due diligence on RERA registration, approvals and delivery timelines is essential.",
    ],
    highlights: [
      { title: "Newer projects", body: "Modern high-rise apartments from multiple developers." },
      { title: "Choice", body: "Both ready-to-move and under-construction options." },
      { title: "Connectivity", body: "Links to Golf Course Road and Sohna Road." },
    ],
    propertyMix: ["apartment", "penthouse", "commercial-retail"],
    checks: [
      "HRERA registration and the declared completion date.",
      "Occupation certificate for ready-to-move towers.",
      "Payment plan, possession clauses and the developer's delivery record.",
    ],
    sellerNote:
      "Resale buyers here compare against new launches. We present your apartment's advantages — immediate possession, completed amenities and a known community.",
    nearby: ["golf-course-road", "sohna-road"],
    faqs: [
      {
        q: "How do I check an under-construction project on Golf Course Extension Road?",
        a: "Verify the project's registration with Haryana RERA, review the declared completion date and approvals, and look at the developer's record of delivering previous projects.",
      },
      {
        q: "Is resale better than a new launch here?",
        a: "Resale offers immediate possession and a completed project you can inspect; new launches can offer more unit choice. We help you compare both on total cost and risk.",
      },
    ],
    seoTitle: "Golf Course Extension Road Gurgaon — Apartments for Sale",
    seoDescription:
      "Ready-to-move and under-construction apartments on Golf Course Extension Road, Gurugram. Compare projects with Om Sai Associates.",
  },
  {
    slug: "sohna-road",
    name: "Sohna Road",
    region: "gurugram",
    city: "Gurugram",
    published: true,
    priority: 43,
    tagline: "An established residential and commercial corridor in South Gurugram.",
    summary:
      "Sohna Road is an established corridor in South Gurugram with residential societies, offices and retail, linking central Gurugram to the newer sectors and Sohna. It offers apartments across a broad range of budgets.",
    intro: [
      "Sohna Road connects central Gurugram with the southern sectors and onwards to Sohna. Along it are residential societies, office buildings and retail developments, making it one of the city's more self-contained corridors.",
      "Buyers find a broad range of apartments here, from established societies to newer projects, as well as commercial space.",
    ],
    highlights: [
      { title: "Range", body: "Apartments across a broad span of budgets." },
      { title: "Mixed use", body: "Residential societies, offices and retail along the corridor." },
      { title: "Connectivity", body: "Links central Gurugram with the southern sectors." },
    ],
    propertyMix: ["apartment", "builder-floor", "commercial-office", "commercial-retail"],
    checks: [
      "Occupation certificate and conveyance deed status.",
      "Maintenance charges and society management.",
      "HRERA registration for newer projects.",
    ],
    sellerNote: "We help Sohna Road owners price against comparable societies and reach serious buyers and tenants.",
    nearby: ["golf-course-extension-road", "dlf-phases"],
    faqs: [
      {
        q: "Is Sohna Road good for renting?",
        a: "Its mix of residential societies and office buildings creates steady rental interest. Check maintenance terms and society rules before signing a lease.",
      },
      {
        q: "What should I check before buying on Sohna Road?",
        a: "Check the occupation certificate, conveyance deed status, maintenance charges and, for newer projects, HRERA registration.",
      },
    ],
    seoTitle: "Sohna Road Gurgaon Property — Apartments & Offices",
    seoDescription:
      "Apartments, builder floors and commercial space on Sohna Road, Gurugram. Buy, sell, rent or lease with Om Sai Associates.",
  },
  {
    slug: "dwarka-expressway",
    name: "Dwarka Expressway",
    region: "gurugram",
    city: "Gurugram",
    published: true,
    priority: 44,
    tagline: "New residential sectors between Dwarka and Gurugram.",
    summary:
      "Dwarka Expressway is a corridor of newer residential sectors in Gurugram along the expressway linking Dwarka in Delhi with NH-48. It is dominated by new and under-construction high-rise projects.",
    intro: [
      "The Dwarka Expressway connects Dwarka in Delhi to NH-48 in Gurugram, and the sectors along its Gurugram stretch have seen extensive residential development. Many projects are recently completed or still under construction.",
      "That makes careful project diligence particularly important: RERA registration, approvals, construction progress and the developer's delivery record.",
    ],
    highlights: [
      { title: "New sectors", body: "Extensive new residential development along the corridor." },
      { title: "Connectivity", body: "Links Dwarka (Delhi) with NH-48 in Gurugram." },
      { title: "Choice", body: "Many projects at different stages of completion." },
    ],
    propertyMix: ["apartment", "penthouse", "commercial-retail"],
    checks: [
      "HRERA registration, approvals and declared completion date.",
      "Actual construction progress versus the payment plan.",
      "Occupation certificate before taking possession.",
    ],
    sellerNote:
      "If you are selling an under-construction unit, transfer rules and developer charges apply. We help you understand them and find buyers accordingly.",
    nearby: ["dwarka", "golf-course-extension-road"],
    faqs: [
      {
        q: "Is it safe to buy under-construction property on Dwarka Expressway?",
        a: "Risk depends on the project and developer. Verify HRERA registration, approvals and construction progress, and look at the developer's delivery record before committing.",
      },
      {
        q: "Can I resell an under-construction flat on Dwarka Expressway?",
        a: "Usually yes, subject to the developer's transfer policy and charges. Check these before agreeing a price.",
      },
    ],
    seoTitle: "Dwarka Expressway Gurgaon — New Apartments for Sale",
    seoDescription:
      "New and under-construction apartments along Dwarka Expressway, Gurugram. Compare projects and check RERA details with Om Sai Associates.",
  },
  {
    slug: "cyber-city",
    name: "Cyber City & MG Road",
    region: "gurugram",
    city: "Gurugram",
    published: true,
    priority: 45,
    tagline: "Gurugram's main office district.",
    summary:
      "DLF Cyber City and the MG Road corridor form Gurugram's main office district, with Grade A office buildings, CyberHub and Rapid Metro access. It is the focus of commercial leasing in Gurugram.",
    intro: [
      "Cyber City is one of North India's largest office districts, home to company headquarters, technology campuses and serviced offices. CyberHub, the Rapid Metro and nearby MG Road make it practical for teams of every size.",
      "For occupiers, the details that drive cost — efficiency, maintenance, power backup, fit-out and lease terms — vary from building to building. For owners, finding a reliable tenant on the right terms is what protects value.",
    ],
    highlights: [
      { title: "Office district", body: "Grade A office buildings and corporate campuses." },
      { title: "Connectivity", body: "Rapid Metro, NH-48 and MG Road." },
      { title: "Amenities", body: "CyberHub dining and retail on site." },
    ],
    propertyMix: ["commercial-office", "commercial-retail", "commercial-building"],
    checks: [
      "Carpet area efficiency compared with the chargeable area.",
      "Maintenance charges, power backup and parking ratio.",
      "Lock-in period, escalation clause and fit-out period.",
    ],
    sellerNote:
      "For office owners, we find tenants who match the building and negotiate lease terms that protect your income.",
    nearby: ["dlf-phases", "golf-course-road"],
    faqs: [
      {
        q: "What should I compare when leasing office space in Cyber City?",
        a: "Compare efficiency (carpet versus chargeable area), maintenance charges, power backup, parking, the lock-in period, escalation and the rent-free fit-out period.",
      },
      {
        q: "Do you help owners lease their office space?",
        a: "Yes. We find suitable tenants, negotiate terms and coordinate the lease documentation.",
      },
    ],
    seoTitle: "Office Space for Lease in Cyber City & MG Road, Gurgaon",
    seoDescription:
      "Office space for lease and sale in DLF Cyber City and MG Road, Gurugram. Commercial leasing support for occupiers and owners from Om Sai Associates.",
  },

  // ──────────────────────────────── Noida ────────────────────────────────
  {
    slug: "noida-expressway",
    name: "Noida Expressway",
    region: "noida",
    city: "Noida",
    published: true,
    priority: 50,
    tagline: "High-rise societies along the Noida–Greater Noida Expressway.",
    summary:
      "The Noida–Greater Noida Expressway corridor is lined with large high-rise residential societies and office developments, with the Aqua Line metro running alongside. It suits buyers who want modern apartments with amenities.",
    intro: [
      "The expressway corridor has become one of the NCR's largest clusters of high-rise housing, with societies offering clubhouses, green areas and security. The Aqua Line metro connects the corridor from Noida to Greater Noida.",
      "Project quality varies, so the occupancy certificate, registry status and society management are key checks.",
    ],
    highlights: [
      { title: "Modern societies", body: "Large high-rise projects with amenities." },
      { title: "Metro", body: "The Aqua Line runs along the corridor." },
      { title: "Workplaces", body: "Office and IT developments along the expressway." },
    ],
    propertyMix: ["apartment", "penthouse", "commercial-office"],
    checks: [
      "UP RERA registration and occupancy certificate for the tower.",
      "Whether registry (sale deed registration) is being executed in the project.",
      "Noida Authority lease terms and transfer charges.",
    ],
    sellerNote: "We help expressway owners reach buyers who are comparing societies and value a completed, well-run project.",
    nearby: ["noida-central", "greater-noida-west"],
    faqs: [
      {
        q: "Which metro line serves the Noida Expressway?",
        a: "The Aqua Line runs along the Noida–Greater Noida Expressway, connecting Noida with Greater Noida.",
      },
      {
        q: "What should I check before buying on the Noida Expressway?",
        a: "Check UP RERA registration, the tower's occupancy certificate, whether registries are being executed and the Noida Authority transfer charges.",
      },
    ],
    seoTitle: "Noida Expressway Property — Apartments for Sale & Rent",
    seoDescription:
      "Apartments in high-rise societies along the Noida–Greater Noida Expressway. Buy, sell or rent with Om Sai Associates.",
  },
  {
    slug: "noida-central",
    name: "Central Noida Sectors",
    region: "noida",
    city: "Noida",
    published: true,
    priority: 51,
    tagline: "Established sectors with independent houses and builder floors.",
    summary:
      "Noida's established central sectors offer independent houses, builder floors and older group housing, close to the Blue Line metro and the DND Flyway towards Delhi.",
    intro: [
      "The older sectors of Noida were developed as plotted residential areas and are known for independent houses and builder floors, often in green, well-established neighbourhoods. Sectors such as 14A, 15A and 44 are among the best-known plotted areas.",
      "The Blue Line metro and the DND Flyway make these sectors practical for those who work in Delhi.",
    ],
    highlights: [
      { title: "Plotted homes", body: "Independent houses and builder floors in established sectors." },
      { title: "Connectivity", body: "Blue Line metro and the DND Flyway towards Delhi." },
      { title: "Established", body: "Mature neighbourhoods with markets and parks." },
    ],
    propertyMix: ["independent-house", "builder-floor", "apartment", "plot"],
    checks: [
      "Noida Authority lease deed, transfer memorandum and charges.",
      "Approvals for construction on the plot.",
      "Title chain from the original allotment.",
    ],
    sellerNote:
      "Transfers in Noida involve the Authority's process. We help sellers prepare documents and set realistic expectations on timelines.",
    nearby: ["noida-expressway", "greater-noida-west"],
    faqs: [
      {
        q: "Is property in Noida's central sectors freehold?",
        a: "Most Noida property is on long-term lease from the Noida Authority. Transfers follow the Authority's process and charges.",
      },
      {
        q: "Are central Noida sectors convenient for Delhi?",
        a: "Yes — the Blue Line metro and the DND Flyway connect them to Delhi.",
      },
    ],
    seoTitle: "Noida Sector Property — Independent Houses & Floors",
    seoDescription:
      "Independent houses, builder floors and apartments in Noida's established central sectors. Buy, sell or rent with Om Sai Associates.",
  },
  {
    slug: "greater-noida-west",
    name: "Greater Noida West",
    region: "noida",
    city: "Greater Noida",
    published: true,
    priority: 52,
    tagline: "Value-focused apartment living in large group-housing projects.",
    summary:
      "Greater Noida West (also called Noida Extension) is a large cluster of group-housing projects offering apartments at more accessible budgets than core Noida. Careful checks on possession, occupancy certificates and registry status are essential.",
    intro: [
      "Greater Noida West has grown into one of the NCR's largest apartment markets, with many group-housing projects offering a wide choice of sizes and budgets.",
      "Project delivery has varied, so buyers should verify RERA registration, the occupancy certificate and registry status for the specific tower, and check society management and maintenance.",
    ],
    highlights: [
      { title: "Budget range", body: "Apartments at more accessible price points than core Noida." },
      { title: "Choice", body: "A large number of projects and unit sizes." },
      { title: "Diligence", body: "Possession, occupancy certificate and registry status are key checks." },
    ],
    propertyMix: ["apartment"],
    checks: [
      "UP RERA registration and declared completion date.",
      "Occupancy certificate for the specific tower.",
      "Whether registries are being executed for completed units.",
      "Society maintenance and management.",
    ],
    sellerNote: "We help owners in completed towers present the advantage of immediate, documented possession.",
    nearby: ["noida-expressway", "noida-central"],
    faqs: [
      {
        q: "Is Greater Noida West the same as Noida Extension?",
        a: "Yes — Greater Noida West is commonly referred to as Noida Extension.",
      },
      {
        q: "What is the most important check when buying in Greater Noida West?",
        a: "Confirm the occupancy certificate for your tower and whether registries are being executed, along with UP RERA registration.",
      },
    ],
    seoTitle: "Greater Noida West (Noida Extension) Apartments",
    seoDescription:
      "Apartments in Greater Noida West / Noida Extension. Compare projects, possession and registry status with Om Sai Associates.",
  },
];

export const PUBLISHED_LOCALITIES = LOCALITIES.filter((l) => l.published).sort((a, b) => a.priority - b.priority);

export function getLocality(slug: string | null | undefined): Locality | undefined {
  if (!slug) return undefined;
  return LOCALITIES.find((l) => l.slug === slug);
}

export function localityName(slug: string | null | undefined): string {
  return getLocality(slug)?.name ?? "";
}

export function localitiesInRegion(region: string): Locality[] {
  return PUBLISHED_LOCALITIES.filter((l) => l.region === region);
}
