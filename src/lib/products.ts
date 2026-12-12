import type { SuitSpec } from "@/three/suit";

export interface Product {
  id: string;
  name: string;
  category: "Suits" | "Tuxedos" | "Sherwanis" | "Bandhgalas" | "Blazers" | "Indo-Western";
  word: string;
  spec: SuitSpec;
  /** background + ink used when the garment is in focus */
  bg: string;
  ink: string;
  description: string;
  occasion: string;
}

/**
 * Placeholder line-up. Names and descriptions are prototype copy, to be replaced
 * with Mizaj's real catalogue. Mizaj is made-to-measure only, so there are no prices.
 */
export const PRODUCTS: Product[] = [
  {
    id: "midnight-navy",
    name: "Midnight Navy Suit",
    category: "Suits",
    word: "NAVY",
    spec: { type: "suit", color: "#1d2a4f", tie: "#7a1f2b" },
    bg: "#0e1530",
    ink: "#eef0f7",
    description: "A two-piece with a notch lapel and a soft shoulder, cut close to the body. The groom's classic.",
    occasion: "Wedding · Reception",
  },
  {
    id: "onyx-tuxedo",
    name: "Onyx Peak-Lapel Tuxedo",
    category: "Tuxedos",
    word: "TUXEDO",
    spec: { type: "tux", color: "#16171b", trim: "#2b2c33" },
    bg: "#08080a",
    ink: "#f2f1ee",
    description: "Satin peak lapels, a single button and a bow tie. Built for black-tie evenings.",
    occasion: "Reception · Black tie",
  },
  {
    id: "ivory-sherwani",
    name: "Ivory Embroidered Sherwani",
    category: "Sherwanis",
    word: "SHERWANI",
    spec: { type: "sherwani", color: "#ece2cb", trim: "#b08a45" },
    bg: "#d9ccb0",
    ink: "#1d170f",
    description: "Knee-length, with gold work at the placket and hem. Made for the muhurtham.",
    occasion: "Muhurtham · Nikah",
  },
  {
    id: "royal-bandhgala",
    name: "Royal Blue Bandhgala",
    category: "Bandhgalas",
    word: "BANDHGALA",
    spec: { type: "bandh", color: "#1f37b5" },
    bg: "#1428a0",
    ink: "#f3f1ea",
    description: "A closed mandarin collar and a column of gold buttons. Formal without a tie.",
    occasion: "Engagement · Festive",
  },
  {
    id: "wine-velvet",
    name: "Wine Velvet Dinner Jacket",
    category: "Blazers",
    word: "VELVET",
    spec: { type: "shawl", color: "#5d1a2b", trim: "#3f0f1c", bow: true },
    bg: "#2a0a13",
    ink: "#f6e9ec",
    description: "A shawl collar in soft velvet for sangeet nights and winter parties.",
    occasion: "Sangeet · Party",
  },
  {
    id: "charcoal-three-piece",
    name: "Charcoal Three-Piece",
    category: "Suits",
    word: "CHARCOAL",
    spec: { type: "three", color: "#3a3c43", tie: "#a8b0c2" },
    bg: "#1c1d21",
    ink: "#efeeec",
    description: "Jacket, trousers and a matching waistcoat. Wear all three, or the waistcoat alone later.",
    occasion: "Wedding · Office",
  },
  {
    id: "sand-indo-western",
    name: "Sand Indo-Western",
    category: "Indo-Western",
    word: "INDO",
    spec: { type: "indo", color: "#c8b28a", trim: "#8c7148" },
    bg: "#bfa982",
    ink: "#1d170f",
    description: "A longline jacket with a mandarin collar. A modern take for the engagement or reception.",
    occasion: "Engagement · Reception",
  },
  {
    id: "bottle-green-blazer",
    name: "Bottle Green Blazer",
    category: "Blazers",
    word: "BLAZER",
    spec: { type: "blazer", color: "#1e3d31" },
    bg: "#0f241c",
    ink: "#eaf1ec",
    description: "Unstructured, with patch pockets. Wear it with trousers or denim for relaxed events.",
    occasion: "Cocktail · Travel",
  },
];

export const FITS = ["Slim", "Tailored", "Classic"] as const;

export const STORES = [
  { city: "Chennai", areas: ["Parry's", "T. Nagar", "Chromepet", "Anna Nagar"] },
  { city: "Coimbatore", areas: ["Cross Cut Road", "R.S. Puram"] },
  { city: "Salem", areas: ["Omalur"] },
  { city: "Madurai", areas: ["K.K. Nagar"] },
  { city: "Trichy", areas: ["New Karur Bypass Road"] },
  { city: "Tirunelveli", areas: ["Vannarpettai"] },
  { city: "Dubai", areas: ["Deira"] },
  { city: "United Kingdom", areas: ["mizaj.uk"] },
];

export const HERO_SHADES = [
  { name: "Midnight", color: "#1d2a4f" },
  { name: "Onyx", color: "#18191d" },
  { name: "Royal", color: "#1f37b5" },
  { name: "Wine", color: "#5d1a2b" },
  { name: "Stone", color: "#8d8577" },
];
