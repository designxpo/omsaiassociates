/**
 * Photography slots used across the public site.
 *
 * Each slot is filled by a file in `public/images/<key>.webp`, produced by
 * `npm run images` from a source file dropped in `assets/photos/<key>.(jpg|png|webp)`.
 * Until a slot is filled, <Photo> borrows a related photograph (STAND_INS in Photo.tsx); with no
 * photographs at all it renders a flat brand surface (never an illustration).
 *
 * `representative: true` marks mood photography (licensed stock or AI-generated) that does NOT show a
 * specific listing or the exact place named beside it. <Photo> labels those, and the terms page explains it.
 * `prompt` is the brief used to generate or source the image — see docs/IMAGE-PROMPTS.md.
 */
export type PhotoTone = "dusk" | "day" | "interior" | "night";

export interface PhotoSlot {
  key: string;
  alt: string;
  tone: PhotoTone;
  representative: boolean;
  prompt: string;
}

const STYLE =
  "Photorealistic architectural photograph, natural light, shot on a full-frame camera with a 24–35mm lens, true-to-life colours, no people, no text, no logos, no watermarks, no signage.";

export const PHOTO_SLOTS = {
  "hero-home": {
    key: "hero-home",
    alt: "A contemporary two-storey family home with warm lights on, set behind a landscaped front lawn at dusk",
    tone: "dusk",
    representative: true,
    prompt: `A contemporary luxury independent house in an upscale South Delhi colony at dusk: white plaster and warm teak cladding, large glass windows glowing with warm interior light, a neat front lawn with frangipani and palms, a low boundary wall, deep blue evening sky. Wide 16:9 composition with the house on the right two-thirds and calm sky on the left. ${STYLE}`,
  },
  "interior-living": {
    key: "interior-living",
    alt: "A calm, sunlit living room with neutral sofas, timber floors and tall windows",
    tone: "interior",
    representative: true,
    prompt: `A bright, elegant living room in a modern Delhi builder floor: ivory walls, oak flooring, a linen sofa, brass floor lamp, indoor plants, tall windows with sheer curtains and soft morning light. Calm, uncluttered, premium but lived-in. 4:5 portrait composition. ${STYLE}`,
  },
  "type-builder-floor": {
    key: "type-builder-floor",
    alt: "A modern four-storey residential building with balconies and stilt parking on a leafy street",
    tone: "day",
    representative: true,
    prompt: `A newly built four-storey residential builder-floor building in South Delhi: stilt parking at ground level, one apartment per floor, clean stone and white facade, glass balconies with planters, mature trees on the street, soft afternoon light. 4:3 composition. ${STYLE}`,
  },
  "type-independent-house": {
    key: "type-independent-house",
    alt: "A white two-storey bungalow with a front garden and a tree-shaded driveway",
    tone: "day",
    representative: true,
    prompt: `An elegant two-storey independent bungalow (kothi) in a quiet Delhi neighbourhood: white facade, dark window frames, a manicured front garden, a tree-shaded driveway, warm late-afternoon light. 4:3 composition. ${STYLE}`,
  },
  "type-apartment": {
    key: "type-apartment",
    alt: "Modern residential towers rising above landscaped gardens in the evening",
    tone: "dusk",
    representative: true,
    prompt: `Premium high-rise residential towers in Gurugram at golden hour: slim modern towers with balconies, landscaped podium gardens and walkways in the foreground, a clear sky. 4:3 composition. ${STYLE}`,
  },
  "type-commercial": {
    key: "type-commercial",
    alt: "A glass-fronted commercial office building reflecting the evening sky",
    tone: "dusk",
    representative: true,
    prompt: `A Grade-A commercial office building in Gurugram's business district at blue hour: glass curtain wall reflecting the sky, lit floors, a landscaped entrance plaza. 4:3 composition. ${STYLE}`,
  },
  "type-plot": {
    key: "type-plot",
    alt: "An open, level residential plot bordered by mature trees and neighbouring homes",
    tone: "day",
    representative: true,
    prompt: `An empty, level residential plot in a planned Delhi colony, cleared and fenced, bordered by mature neem trees and neighbouring low-rise homes, soft morning light. 4:3 composition. ${STYLE}`,
  },
  "type-farmhouse": {
    key: "type-farmhouse",
    alt: "A single-storey farmhouse with wide lawns and tall trees in soft evening light",
    tone: "dusk",
    representative: true,
    prompt: `A luxury farmhouse on the southern fringe of Delhi: a single-storey contemporary house with deep verandas, sweeping lawns, tall trees and a reflecting pool, warm evening light. 4:3 composition. ${STYLE}`,
  },
  "region-south-delhi": {
    key: "region-south-delhi",
    alt: "A quiet, tree-lined residential street with modern low-rise homes in morning light",
    tone: "day",
    representative: true,
    prompt: `A quiet tree-lined residential lane in an upscale South Delhi colony in early morning: modern low-rise builder floors behind boundary walls, bougainvillea, parked cars, dappled sunlight through mature trees. 16:10 composition. ${STYLE}`,
  },
  "region-central-delhi": {
    key: "region-central-delhi",
    alt: "A white colonial-era bungalow behind a lawn and old trees on a wide avenue",
    tone: "day",
    representative: true,
    prompt: `A stately white colonial-era bungalow in Lutyens' Delhi behind a large lawn, with old jamun and neem trees and a wide quiet avenue, soft winter sunlight. 16:10 composition. ${STYLE}`,
  },
  "region-west-delhi": {
    key: "region-west-delhi",
    alt: "A wide residential avenue lined with modern family homes and trees",
    tone: "day",
    representative: true,
    prompt: `A wide residential avenue in West Delhi lined with modern three- and four-storey family homes, trees and neat pavements, warm afternoon light. 16:10 composition. ${STYLE}`,
  },
  "region-gurugram": {
    key: "region-gurugram",
    alt: "A skyline of modern towers and a broad road at dusk",
    tone: "dusk",
    representative: true,
    prompt: `The modern skyline of Gurugram at dusk: glass office towers and premium residential high-rises along a broad, landscaped road, light trails, warm sky. 16:10 composition. ${STYLE}`,
  },
  "region-noida": {
    key: "region-noida",
    alt: "Residential high-rise towers beside a wide expressway at golden hour",
    tone: "dusk",
    representative: true,
    prompt: `Residential high-rise towers beside the Noida Expressway at golden hour: well-planned societies with greenery, a wide road in the foreground. 16:10 composition. ${STYLE}`,
  },
  "consult-keys": {
    key: "consult-keys",
    alt: "House keys and a folder of documents on a wooden desk beside a cup of tea",
    tone: "interior",
    representative: true,
    prompt: `A still life on a walnut desk: a set of house keys with a brass key ring, a neat folder of property documents, a fountain pen and a cup of masala chai, soft window light, shallow depth of field. 4:3 composition. ${STYLE}`,
  },
  "office-interior": {
    key: "office-interior",
    alt: "A calm consultation room with a round table, chairs and natural light",
    tone: "interior",
    representative: true,
    prompt: `A calm, premium consultation room in a boutique real-estate office: a round walnut table with four upholstered chairs, deep green accent wall, framed architectural prints, plants, natural light. 4:3 composition. ${STYLE}`,
  },
  "footer-leaves": {
    key: "footer-leaves",
    alt: "",
    tone: "night",
    representative: false,
    prompt: `Close-up of dark green tropical leaves (monstera and palm) in deep shadow against a near-black forest-green background, moody low-key lighting, lots of negative space. 3:2 composition. ${STYLE}`,
  },
} as const satisfies Record<string, PhotoSlot>;

export type PhotoKey = keyof typeof PHOTO_SLOTS;

/** Which photo stands in for each property category, region and insight category. */
export const TYPE_PHOTO: Record<string, PhotoKey> = {
  "builder-floor": "type-builder-floor",
  "independent-house": "type-independent-house",
  apartment: "type-apartment",
  penthouse: "type-apartment",
  commercial: "type-commercial",
  "commercial-office": "type-commercial",
  "commercial-retail": "type-commercial",
  "commercial-showroom": "type-commercial",
  "commercial-building": "type-commercial",
  plot: "type-plot",
  farmhouse: "type-farmhouse",
};

export function photoForType(type: string): PhotoKey {
  return TYPE_PHOTO[type] ?? (type.startsWith("commercial") ? "type-commercial" : "type-builder-floor");
}

export const REGION_PHOTO: Record<string, PhotoKey> = {
  "south-delhi": "region-south-delhi",
  "central-delhi": "region-central-delhi",
  "west-delhi": "region-west-delhi",
  gurugram: "region-gurugram",
  noida: "region-noida",
};

export const INSIGHT_PHOTO: Record<string, PhotoKey> = {
  Buying: "type-builder-floor",
  Selling: "type-independent-house",
  Renting: "interior-living",
  Commercial: "type-commercial",
  Documents: "consult-keys",
  Localities: "region-south-delhi",
};
