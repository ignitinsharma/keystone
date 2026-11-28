import type { properties } from "../../src/lib/db/schema";

type Property = Omit<typeof properties.$inferInsert, "ownerId" | "coverImage" | "amenities" | "status"> & {
  amenities: string[];
  occupied: number;
  baseRent: number;
  photos: number[];
  draft?: boolean;
};

export const listings: Property[] = [
  { title: "Cedar Court", slug: "cedar-court", type: "apartment", address: "18, 12th Main Road, Indiranagar, Bengaluru 560038", city: "Bengaluru", state: "Karnataka", lat: "12.978400", lng: "77.640800", occupied: 3, baseRent: 38500, photos: [3, 4, 7],
    description: "Morning light reaches the living rooms through east-facing balconies. The metro, bakeries and grocery shops around 100 Feet Road are within walking distance.", amenities: ["Balcony", "Covered parking", "Lift", "Power backup", "Fibre ready", "Security"] },
  { title: "The Fern House", slug: "fern-house", type: "house", address: "44, 5th Block, Koramangala, Bengaluru 560095", city: "Bengaluru", state: "Karnataka", lat: "12.934500", lng: "77.621300", occupied: 2, baseRent: 51000, photos: [6, 9, 1],
    description: "Set back from the road, this low-rise house has a shaded courtyard and a quiet lane entrance. The larger homes have a separate utility area for laundry.", amenities: ["Courtyard", "Utility area", "Pet friendly", "Water filtration", "Gated entry", "Bike parking"] },
  { title: "Harbour Nook", slug: "harbour-nook", type: "studio", address: "27, Chapel Road, Bandra West, Mumbai 400050", city: "Mumbai", state: "Maharashtra", lat: "19.053900", lng: "72.827300", occupied: 0, baseRent: 46000, photos: [4, 3, 9],
    description: "These furnished studios make room for a proper desk without crowding the bed. The building sits between the cafés on Hill Road and the lanes leading toward Bandstand.", amenities: ["Furnished", "Air conditioning", "Kitchenette", "Lift", "Laundry room", "Intercom"] },
  { title: "Palm Gate Residences", slug: "palm-gate-residences", type: "apartment", address: "53, Yari Road, Versova, Mumbai 400061", city: "Mumbai", state: "Maharashtra", lat: "19.136000", lng: "72.814600", occupied: 3, baseRent: 62000, photos: [3, 11, 7],
    description: "Deep windowsills catch the afternoon light, and the living area has room for a six-seat table. There is a staffed entrance and covered parking behind the building.", amenities: ["Lift", "Covered parking", "Staffed entry", "Gym", "Air conditioning", "Power backup"] },
  { title: "Gulmohar Steps", slug: "gulmohar-steps", type: "apartment", address: "11, Lane 6, Koregaon Park, Pune 411001", city: "Pune", state: "Maharashtra", lat: "18.538900", lng: "73.898000", occupied: 2, baseRent: 33000, photos: [7, 4, 9],
    description: "A broad balcony looks onto trees rather than the main road. The kitchen closes off from the living room, making it easier to cook while someone works from home.", amenities: ["Balcony", "Lift", "Garden", "Bike parking", "Power backup", "Fibre ready"] },
  { title: "Juniper Rooms", slug: "juniper-rooms", type: "pg", address: "72, Hinjawadi Phase 1 Road, Pune 411057", city: "Pune", state: "Maharashtra", lat: "18.591400", lng: "73.738900", occupied: 2, baseRent: 11000, photos: [9, 11, 4],
    description: "These private rooms share a kitchen and a quiet study table downstairs. The bus stop on the main road is convenient for commuters headed into the IT park.", amenities: ["Furnished", "Shared kitchen", "Wi-Fi", "Laundry room", "Housekeeping", "Bike parking"] },
  { title: "Aravalli Terrace", slug: "aravalli-terrace", type: "apartment", address: "36, Sector 56 Main Road, Gurugram 122011", city: "Gurugram", state: "Haryana", lat: "28.424000", lng: "77.093400", occupied: 3, baseRent: 44000, photos: [11, 3, 1],
    description: "Sliding doors open the living room onto a terrace with space for chairs. The Rapid Metro and the produce market are both within a short walk.", amenities: ["Terrace", "Gated entry", "Lift", "Covered parking", "Power backup", "Air conditioning"] },
  { title: "Neem Lane Villas", slug: "neem-lane-villas", type: "villa", address: "14, Nirvana Country, Sector 50, Gurugram 122018", city: "Gurugram", state: "Haryana", lat: "28.420400", lng: "77.066500", occupied: 2, baseRent: 82000, photos: [0, 1, 10, 5],
    description: "Each villa has a private entrance and a family room upstairs. The back patio stays shaded through most of the afternoon.", amenities: ["Private garden", "Patio", "Covered parking", "Utility room", "Security", "Power backup", "Pet friendly"] },
  { title: "Rose Garden Row", slug: "rose-garden-row", type: "house", address: "88, Sector 16, Chandigarh 160015", city: "Chandigarh", state: "Chandigarh", lat: "30.745000", lng: "76.781000", occupied: 2, baseRent: 29000, photos: [6, 7, 2],
    description: "A small front lawn separates the homes from a broad residential street. The Rose Garden and the sector market are close enough for evening walks and errands.", amenities: ["Front lawn", "Utility area", "Off-street parking", "Pet friendly", "Water filtration", "Gated entry"] },
  { title: "Deccan Light Studios", slug: "deccan-light-studios", type: "studio", address: "21, Botanical Garden Road, Kondapur, Hyderabad 500084", city: "Hyderabad", state: "Telangana", lat: "17.463700", lng: "78.365100", occupied: 0, baseRent: 22000, photos: [4, 9, 11],
    description: "The studios have built-in desks, storage under the bed, and a window beside the kitchenette. The building is a short commute from HITEC City.", amenities: ["Kitchenette", "Furnished", "Air conditioning", "Lift", "Laundry room", "Fibre ready"] },
  { title: "Banyan Ridge", slug: "banyan-ridge", type: "apartment", address: "30, Road No. 45, Jubilee Hills, Hyderabad 500033", city: "Hyderabad", state: "Telangana", lat: "17.431500", lng: "78.404200", occupied: 2, baseRent: 43000, photos: [11, 7, 3],
    description: "The bedrooms face away from the road, and the dining area opens onto a sheltered balcony. The building sits uphill from shops and cafés on Road No. 45.", amenities: ["Balcony", "Covered parking", "Power backup", "Lift", "Security", "Fibre ready"] },
  { title: "Casa Mandovi", slug: "casa-mandovi", type: "villa", address: "9, Betim Village Road, Bardez, Goa 403101", city: "Goa", state: "Goa", lat: "15.511600", lng: "73.833500", occupied: 0, baseRent: 64000, photos: [5, 8, 10, 0], draft: true,
    description: "A shaded verandah opens onto a garden with room for an outdoor table. The Betim ferry landing is nearby for trips across the Mandovi to Panaji.", amenities: ["Verandah", "Garden", "Air conditioning", "Off-street parking", "Utility room", "Pet friendly"] },
];
