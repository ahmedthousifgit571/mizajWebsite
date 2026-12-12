/**
 * The wardrobe. Each look is one garment worn by a model, cut out on a transparent background.
 *
 * Images: public/looks/<id>.webp (model cut-out), public/looks/thumbs/<id>.webp (small),
 * public/looks/garments/<id>.webp (the garment alone, for the rail; cut from the model photo, hands filled in).
 * The current images are PLACEHOLDERS taken from the category tiles on mizaj.com,
 * background removed with rembg. Replace them with the studio shoot when it's ready.
 *
 * 360° spins: when a look has `frames`, the Fitting Room lets the visitor drag to turn the
 * model. Put the turntable frames (24–36 cut-outs, front first, turning clockwise) in
 * public/looks/<id>/01.webp … and list them here, e.g. frames: spin("tuxedo", 36).
 */
export interface Look {
  id: string;
  no: string;
  name: string;
  word: string;
  line: string;
  occasion: string;
  fabrics: string[];
  /** Background glow and accent for this look */
  tint: string;
  frames?: string[];
  /** Garment cut-out box inside the 1063×1600 model photo: [x0, y0, x1, y1] */
  g: [number, number, number, number];
  /** Pale wash for the ivory showroom when this look is in focus */
  wash: string;
}

export const spin = (id: string, n: number) =>
  Array.from({ length: n }, (_, i) => `looks/${id}/${String(i + 1).padStart(2, "0")}.webp`);

export const LOOKS: Look[] = [
  {
    id: "wedding-suit",
    g: [123, 442, 938, 1441],
    wash: "#dfe2ea",
    no: "01",
    name: "Wedding Suit",
    word: "Wedding",
    line: "A midnight-blue three-piece with a satin peak lapel and an ivory waistcoat. Cut for the reception and the photos that last.",
    occasion: "Reception · Wedding day",
    fabrics: ["Italian wool", "Satin lapel"],
    tint: "#24345e",
  },
  {
    id: "tuxedo",
    g: [143, 426, 937, 1345],
    wash: "#e4e2dc",
    no: "02",
    name: "Tuxedo",
    word: "Tuxedo",
    line: "A woven jacquard jacket with a black shawl collar, worn with a matching waistcoat and a bow tie.",
    occasion: "Reception · Sangeet",
    fabrics: ["Jacquard", "Satin shawl"],
    tint: "#4a4a44",
  },
  {
    id: "aari-work",
    g: [122, 426, 1040, 1393],
    wash: "#e2e1e4",
    no: "03",
    name: "Aari Work Suit",
    word: "Aari",
    line: "Hand-done aari embroidery climbs the lapel of a black dinner jacket. Each piece takes days of needlework.",
    occasion: "Reception · Engagement",
    fabrics: ["Wool blend", "Aari embroidery"],
    tint: "#3b3f4c",
  },
  {
    id: "indo-western",
    g: [318, 314, 870, 1425],
    wash: "#e3e0e3",
    no: "04",
    name: "Indo-Western",
    word: "Indo",
    line: "A long black jacket with tonal sequins and a brooch at the chest. Cut like a sherwani, worn like a suit.",
    occasion: "Engagement · Sangeet",
    fabrics: ["Terry rayon", "Sequin work"],
    tint: "#2c2a33",
  },
  {
    id: "sherwani",
    g: [141, 442, 924, 1576],
    wash: "#e1eadf",
    no: "05",
    name: "Sherwani",
    word: "Sherwani",
    line: "Pistachio raw silk with gold zardozi on the collar, the placket and the cuffs. Made for the muhurtham.",
    occasion: "Wedding day · Nikah",
    fabrics: ["Raw silk", "Zardozi"],
    tint: "#4f6b58",
  },
  {
    id: "bandhgala",
    g: [141, 403, 921, 1377],
    wash: "#dde0ea",
    no: "06",
    name: "Bandhgala",
    word: "Bandhgala",
    line: "A navy jodhpuri with a closed mandarin collar and a long line of covered buttons. Sharp and simple.",
    occasion: "Engagement · Formal dinner",
    fabrics: ["Poly-wool", "Covered buttons"],
    tint: "#1f2747",
  },
  {
    id: "bandi",
    g: [225, 314, 857, 1457],
    wash: "#dde2ee",
    no: "07",
    name: "Bandi",
    word: "Bandi",
    line: "A printed Nehru jacket over a silk kurta set. Easy to wear for the haldi, the mehendi and the morning after.",
    occasion: "Haldi · Mehendi",
    fabrics: ["Cotton blend", "Silk kurta"],
    tint: "#1d2c63",
  },
  {
    id: "blazer",
    g: [199, 351, 908, 1105],
    wash: "#dde7f1",
    no: "08",
    name: "Blazer",
    word: "Blazer",
    line: "A powder-blue single-breasted blazer with a navy pocket square. Wear it over a tee or with a shirt and tie.",
    occasion: "Cocktail · Office",
    fabrics: ["Linen blend", "Half-canvas"],
    tint: "#3f6aa0",
  },
  {
    id: "safari",
    g: [158, 442, 918, 1361],
    wash: "#e3e3e1",
    no: "09",
    name: "Safari Suit",
    word: "Safari",
    line: "A grey safari with flap pockets, epaulettes and metal buttons. A classic, recut with a cleaner fit.",
    occasion: "Daywear · Functions",
    fabrics: ["Poly-wool", "Metal buttons"],
    tint: "#55585c",
  },
  {
    id: "waistcoat",
    g: [136, 474, 949, 1377],
    wash: "#dfe1e9",
    no: "10",
    name: "Waistcoat",
    word: "Waistcoat",
    line: "A navy six-button waistcoat that turns a shirt and trousers into an outfit. Ask for it with any suit.",
    occasion: "Cocktail · Groomsmen",
    fabrics: ["Wool blend", "Satin back"],
    tint: "#1e2a4d",
  },
];

export const MODEL_W = 1063;
export const MODEL_H = 1600;

export const FITS = ["Slim", "Tailored", "Classic"] as const;

export const STORES = [
  { city: "Chennai", areas: ["Parry's", "T. Nagar", "Chromepet", "Anna Nagar"] },
  { city: "Coimbatore", areas: ["Cross Cut Road", "R.S. Puram"] },
  { city: "Salem", areas: ["Omalur"] },
  { city: "Madurai", areas: ["K.K. Nagar"] },
  { city: "Trichy", areas: ["New Karur Bypass Road"] },
  { city: "Tirunelveli", areas: ["Vannarpettai"] },
  { city: "Dubai", areas: ["mizaj.ae"] },
  { city: "United Kingdom", areas: ["mizaj.uk"] },
];

/**
 * Booking. Put Mizaj's WhatsApp number here (country code, digits only, e.g. "9198XXXXXXXX")
 * and the "Send on WhatsApp" button will open a chat with the request filled in.
 * Left empty, it falls back to the contact page.
 */
export const WHATSAPP_NUMBER = "918925852234"; // from the Contact page on mizaj.com
export const CONTACT_URL = "https://www.mizaj.com/contact/";

export const asset = (p: string) => p; // relative paths work from any base
