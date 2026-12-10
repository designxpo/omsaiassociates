# Website photography — slots and prompts

The site is designed around photography. Every image position is a named **slot**; until a slot has a file, the site shows a quiet tonal surface in its place (no drawings).

## How to add or replace a photo

1. Generate (e.g. in ChatGPT) or license a photo for a slot using the prompt below. Landscape originals of at least 2400px wide work best.
2. Save it as `assets/photos/<slot>.jpg` (or `.png` / `.webp`) — the file name must be exactly the slot name.
3. Run `npm run images`. This writes `public/images/<slot>.webp` and records it in `src/content/image-manifest.json`.
4. If you replaced `hero-home`, run `npm run og` to rebuild the social-share image.
5. Commit the changes, and redeploy.

## Honesty rules

- These are **representative** images. They must never be presented as a specific listing. The site labels them automatically ("Representative image"), and the Terms explain it.
- Real listing photos are uploaded per property in **Admin → Listings**, never through these slots.
- No people (they could be mistaken for our team or clients), no readable signage, no recognisable private homes.
- If you use stock photography, keep the licence record (source URL, licence, date) in `assets/photos/LICENCES.md`.

Every prompt ends with the same style line: _Photorealistic architectural photograph, natural light, shot on a full-frame camera with a 24–35mm lens, true-to-life colours, no people, no text, no logos, no watermarks, no signage._

## Slots

### `hero-home`

- Used for: A contemporary two-storey family home with warm lights on, set behind a landscaped front lawn at dusk
- Fallback tone: dusk

> A contemporary luxury independent house in an upscale South Delhi colony at dusk: white plaster and warm teak cladding, large glass windows glowing with warm interior light, a neat front lawn with frangipani and palms, a low boundary wall, deep blue evening sky. Wide 16:9 composition with the house on the right two-thirds and calm sky on the left. Photorealistic architectural photograph, natural light, shot on a full-frame camera with a 24–35mm lens, true-to-life colours, no people, no text, no logos, no watermarks, no signage.

### `interior-living`

- Used for: A calm, sunlit living room with neutral sofas, timber floors and tall windows
- Fallback tone: interior

> A bright, elegant living room in a modern Delhi builder floor: ivory walls, oak flooring, a linen sofa, brass floor lamp, indoor plants, tall windows with sheer curtains and soft morning light. Calm, uncluttered, premium but lived-in. 4:5 portrait composition. Photorealistic architectural photograph, natural light, shot on a full-frame camera with a 24–35mm lens, true-to-life colours, no people, no text, no logos, no watermarks, no signage.

### `type-builder-floor`

- Used for: A modern four-storey residential building with balconies and stilt parking on a leafy street
- Fallback tone: day

> A newly built four-storey residential builder-floor building in South Delhi: stilt parking at ground level, one apartment per floor, clean stone and white facade, glass balconies with planters, mature trees on the street, soft afternoon light. 4:3 composition. Photorealistic architectural photograph, natural light, shot on a full-frame camera with a 24–35mm lens, true-to-life colours, no people, no text, no logos, no watermarks, no signage.

### `type-independent-house`

- Used for: A white two-storey bungalow with a front garden and a tree-shaded driveway
- Fallback tone: day

> An elegant two-storey independent bungalow (kothi) in a quiet Delhi neighbourhood: white facade, dark window frames, a manicured front garden, a tree-shaded driveway, warm late-afternoon light. 4:3 composition. Photorealistic architectural photograph, natural light, shot on a full-frame camera with a 24–35mm lens, true-to-life colours, no people, no text, no logos, no watermarks, no signage.

### `type-apartment`

- Used for: Modern residential towers rising above landscaped gardens in the evening
- Fallback tone: dusk

> Premium high-rise residential towers in Gurugram at golden hour: slim modern towers with balconies, landscaped podium gardens and walkways in the foreground, a clear sky. 4:3 composition. Photorealistic architectural photograph, natural light, shot on a full-frame camera with a 24–35mm lens, true-to-life colours, no people, no text, no logos, no watermarks, no signage.

### `type-commercial`

- Used for: A glass-fronted commercial office building reflecting the evening sky
- Fallback tone: dusk

> A Grade-A commercial office building in Gurugram's business district at blue hour: glass curtain wall reflecting the sky, lit floors, a landscaped entrance plaza. 4:3 composition. Photorealistic architectural photograph, natural light, shot on a full-frame camera with a 24–35mm lens, true-to-life colours, no people, no text, no logos, no watermarks, no signage.

### `type-plot`

- Used for: An open, level residential plot bordered by mature trees and neighbouring homes
- Fallback tone: day

> An empty, level residential plot in a planned Delhi colony, cleared and fenced, bordered by mature neem trees and neighbouring low-rise homes, soft morning light. 4:3 composition. Photorealistic architectural photograph, natural light, shot on a full-frame camera with a 24–35mm lens, true-to-life colours, no people, no text, no logos, no watermarks, no signage.

### `type-farmhouse`

- Used for: A single-storey farmhouse with wide lawns and tall trees in soft evening light
- Fallback tone: dusk

> A luxury farmhouse on the southern fringe of Delhi: a single-storey contemporary house with deep verandas, sweeping lawns, tall trees and a reflecting pool, warm evening light. 4:3 composition. Photorealistic architectural photograph, natural light, shot on a full-frame camera with a 24–35mm lens, true-to-life colours, no people, no text, no logos, no watermarks, no signage.

### `region-south-delhi`

- Used for: A quiet, tree-lined residential street with modern low-rise homes in morning light
- Fallback tone: day

> A quiet tree-lined residential lane in an upscale South Delhi colony in early morning: modern low-rise builder floors behind boundary walls, bougainvillea, parked cars, dappled sunlight through mature trees. 16:10 composition. Photorealistic architectural photograph, natural light, shot on a full-frame camera with a 24–35mm lens, true-to-life colours, no people, no text, no logos, no watermarks, no signage.

### `region-central-delhi`

- Used for: A white colonial-era bungalow behind a lawn and old trees on a wide avenue
- Fallback tone: day

> A stately white colonial-era bungalow in Lutyens' Delhi behind a large lawn, with old jamun and neem trees and a wide quiet avenue, soft winter sunlight. 16:10 composition. Photorealistic architectural photograph, natural light, shot on a full-frame camera with a 24–35mm lens, true-to-life colours, no people, no text, no logos, no watermarks, no signage.

### `region-west-delhi`

- Used for: A wide residential avenue lined with modern family homes and trees
- Fallback tone: day

> A wide residential avenue in West Delhi lined with modern three- and four-storey family homes, trees and neat pavements, warm afternoon light. 16:10 composition. Photorealistic architectural photograph, natural light, shot on a full-frame camera with a 24–35mm lens, true-to-life colours, no people, no text, no logos, no watermarks, no signage.

### `region-gurugram`

- Used for: A skyline of modern towers and a broad road at dusk
- Fallback tone: dusk

> The modern skyline of Gurugram at dusk: glass office towers and premium residential high-rises along a broad, landscaped road, light trails, warm sky. 16:10 composition. Photorealistic architectural photograph, natural light, shot on a full-frame camera with a 24–35mm lens, true-to-life colours, no people, no text, no logos, no watermarks, no signage.

### `region-noida`

- Used for: Residential high-rise towers beside a wide expressway at golden hour
- Fallback tone: dusk

> Residential high-rise towers beside the Noida Expressway at golden hour: well-planned societies with greenery, a wide road in the foreground. 16:10 composition. Photorealistic architectural photograph, natural light, shot on a full-frame camera with a 24–35mm lens, true-to-life colours, no people, no text, no logos, no watermarks, no signage.

### `consult-keys`

- Used for: House keys and a folder of documents on a wooden desk beside a cup of tea
- Fallback tone: interior

> A still life on a walnut desk: a set of house keys with a brass key ring, a neat folder of property documents, a fountain pen and a cup of masala chai, soft window light, shallow depth of field. 4:3 composition. Photorealistic architectural photograph, natural light, shot on a full-frame camera with a 24–35mm lens, true-to-life colours, no people, no text, no logos, no watermarks, no signage.

### `office-interior`

- Used for: A calm consultation room with a round table, chairs and natural light
- Fallback tone: interior

> A calm, premium consultation room in a boutique real-estate office: a round walnut table with four upholstered chairs, deep green accent wall, framed architectural prints, plants, natural light. 4:3 composition. Photorealistic architectural photograph, natural light, shot on a full-frame camera with a 24–35mm lens, true-to-life colours, no people, no text, no logos, no watermarks, no signage.

### `footer-leaves`

- Used for: decoration (footer background)
- Fallback tone: night

> Close-up of dark green tropical leaves (monstera and palm) in deep shadow against a near-black forest-green background, moody low-key lighting, lots of negative space. 3:2 composition. Photorealistic architectural photograph, natural light, shot on a full-frame camera with a 24–35mm lens, true-to-life colours, no people, no text, no logos, no watermarks, no signage.
