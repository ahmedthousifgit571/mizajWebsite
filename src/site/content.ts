import type { StoreKind } from "./Stores";
/**
 * Copy taken from www.mizaj.com (Home, About us, Stores, Customization, Men's Attire, Fabrics, Blogs, Contact),
 * read on 12 Dec 2026. Edit here to change what the site says.
 */

export const ENQUIRY = { label: "+91 81441 10110", tel: "+918144110110" };
export const WHATSAPP = { label: "+91 89258 52234", number: "918925852234" };
export const EMAIL = "customercare@mizaj.com";
/** Head office, as mizaj.com's footer gives it */
export const HEAD_OFFICE = {
  name: "Mizaj International Private Limited",
  lines: ["New No. 3/1, Old No. 2/2,", "Nawab Habibullah Avenue 1st Street,", "Nungambakkam, Chennai – 600 006"],
};

/** Social profiles linked from mizaj.com's footer. Its X icon points at the LinkedIn page, so X is left out until there's a real handle. */
export const SOCIALS = [
  { name: "Facebook", url: "https://www.facebook.com/mizajofficial/" },
  { name: "Instagram", url: "https://www.instagram.com/mizaj_official/" },
  { name: "LinkedIn", url: "https://www.linkedin.com/company/mizajofficial/" },
  { name: "YouTube", url: "https://www.youtube.com/@Mizaj-official" },
];

export const OFFICE = "No. 3/1 and 2 (2/1 & 2) Nawab Habibullah Avenue 1st Street, Nungambakkam, Chennai – 600 006";

/** Header links, in the order the sections appear on the page */
export const NAV = [
  { label: "Home", href: "#home" },
  { label: "Men's attire", href: "#rail" },
  { label: "About us", href: "#about" },
  { label: "Why us", href: "#why" },
  { label: "Customization", href: "#customization" },
  { label: "Fabrics", href: "#fabrics" },
  { label: "Stores", href: "#stores" },
  { label: "Reviews", href: "#reviews" },
  { label: "Blogs", href: "#blogs" },
  { label: "Contact", href: "#contact" },
];

export const STATS = [
  { n: 80, suffix: "+", label: "Tailoring units" },
  { n: 1000, suffix: "+", label: "Colour choices" },
  { n: 100, suffix: "+", label: "Dashing styles" },
  { n: 50, suffix: "k+", label: "Happy grooms" },
];

export const ABOUT = {
  lead: "Customized wedding attire. Customized celebration dressing.",
  intro:
    "Welcome to the world of perfection. Get dressed, classic or contemporary, customized to suit your body and budget. 50,000 happy grooms will vouch for our veracity!",
  story: [
    "Since 2010, Mizaj has redefined fashion with innovation, precision, and an unwavering commitment to quality. Born in Chennai, we stand as a symbol of class, elevating India’s fashion landscape with bespoke tailoring that blends tradition and modernity.",
    "For your wedding day, we bring unparalleled customization—whether you envision a classic masterpiece or a contemporary statement, we tailor each detail to fit your style, silhouette, and budget flawlessly. With over 50,000 grooms dressed to perfection, Mizaj is more than fashion—it’s an evolving attitude of success.",
  ],
  ceo: {
    title: "Clothing that makes you feel beautiful and confident.",
    quote: [
      "Inspired by my father, I took to entrepreneurship at a very young age and groomed myself to become one part entrepreneur and one part learner. Entrepreneurship to me is all about belief, commitment and delivery to do something out of the box, something that will set me apart.",
      "India’s textile industry is primed to capitalize on the ever-changing global economic and fashion trends. Due to the global influence and rapid modernization, the Indian fashion and apparel industry is filled with opportunities.",
      "After years of learning and experience, I realised that to be successful in business, you bring a change that can disrupt the constant. I believe that sharp dressing inspires great confidence and success. Mizaj is all about bringing that change. We are successfully bringing back suits as a fashion for everyone. We are reviving the tradition of tailored clothing and my vision is to take the brand Mizaj to the global stage.",
      "Suits have long been associated with elite fashion, yet they stand as a powerful and elegant expression of one’s persona, transcending class and affordability. Mizaj as a brand specializing in custom-tailored suits has tapped into this market by making suits more affordable and bringing suits to people from every walk of life.",
    ],
    name: "Abdul Raafi",
    role: "Founder & CEO",
  },
  factory: {
    title: "Customised excellence with unmatched quality",
    intro:
      "Mizaj has quickly risen to become a standout name in the world of custom-tailored suits in Tamil Nadu, earning the trust of over 50,000 satisfied gentlemen. What was once a luxury for the few, Mizaj has made high-quality, custom-tailored suits accessible to all, offering sophistication and elegance at affordable prices.",
    body: "Our 18,000 sq. ft. facility is home to over 80 highly skilled tailors, each working diligently to craft suits that deliver the perfect fit, impeccable style, and timely delivery. We’re committed to giving you the perfect look, crafted to perfection, delivered on time.",
  },
};

export const ROADMAP: { y: string; t: string; k: StoreKind }[] = [
  { y: "2010", t: "The first Mizaj store in Parry's, Chennai", k: "parrys" },
  { y: "2021", t: "The flagship store in T. Nagar, the prime shopping destination in Chennai", k: "tnagar" },
  { y: "2022", t: "The experiential store at the Grand Galada Mall (opp. to the airport)", k: "galada" },
  { y: "2023", t: "Cross Cut Road, Coimbatore: our first location outside Chennai", k: "cbe" },
  { y: "Oct 2023", t: "A new store in KK Nagar, Madurai", k: "madurai" },
  { y: "2024", t: "The new store at New Karur Bypass Road, Trichy", k: "trichy" },
  { y: "May 2025", t: "Our 7th store, in Chromepet, Chennai", k: "chromepet" },
  { y: "Jun 2025", t: "Our first international store, in Dubai", k: "dubai" },
  { y: "Dec 2025", t: "Vannarpettai, Tirunelveli", k: "nellai" },
  { y: "Apr 2026", t: "Our interstate expansion: Jayanagar, Bengaluru", k: "blr" },
  { y: "Aug 2026", t: "Omalur Main Road, Salem", k: "salem" },
  { y: "Sep 2026", t: "Our second Coimbatore store, in R.S. Puram", k: "rspuram" },
];

export const WHY = [
  { t: "15-year experience", d: "Our years of service have helped us refine our delivery and adapt to the current fashion trends." },
  { t: "Customized wedding fit", d: "We know what’ll fit you right and how to make it fit right." },
  { t: "First-time right fitting", d: "Perfect fit every time, made just for you to impress and last a lifetime." },
  { t: "Ethnic collections", d: "Western or ethnic, we’ve got you covered for all your wedding themes." },
  { t: "Matching clothes", d: "Suits that match your wedding theme and your better half’s colours." },
  { t: "In any pattern or style", d: "Customised patterns for all your wedding themes, trendy and ethnic." },
  { t: "Aari work: beads, embroidery", d: "We don’t stop with thread work; we take it further with beads and stone work." },
  { t: "Personal fashion consultant", d: "A team of experts ready to help style your outfit, and how to dress in the future." },
  { t: "Free alteration for 3 months", d: "Concerned about weight changes? Enjoy peace of mind with 3 months of free alterations." },
  { t: "Video call shopping", d: "Shop from home, or from far away, with our video call shopping service." },
];

export const PROCESS = {
  title: "Redefining the prowess of customization, one suit at a time",
  intro:
    "We redefine custom tailoring with precision, artistry, and an expert team dedicated to transforming fine fabrics into exceptional suits. Here’s how your journey to the perfect suit unfolds.",
  steps: [
    { t: "Select your fabric", d: "Begin by choosing from our premium collection, featuring the finest cottons, luxurious wools, and everything in between. Your fabric sets the foundation for your masterpiece." },
    { t: "Precision measurements", d: "A flawless fit starts with precision. Our seasoned tailors ensure meticulous measurements, guaranteeing the best-fitting suit you’ve ever owned." },
    { t: "Define your style", d: "From timeless classics to sophisticated ethnic designs and sleek contemporary cuts, explore styles tailored to your personality with expert guidance from our stylists." },
    { t: "The perfect cut", d: "A well-cut suit speaks volumes. With expert craftsmanship and advanced GERBER technology, every cut is engineered for flawless structure and drape." },
    { t: "Impeccable stitching", d: "Our Italian-inspired stitching technique enhances durability and elegance, blending tradition and modern refinement with personalized styling options." },
    { t: "Showcase your masterpiece", d: "Try on your tailored creation, request fine-tuning if needed, and step out in confidence in a suit that’s uniquely yours." },
  ],
  facility: "Cutting-edge tech. A world-class tailoring unit: an 18,000 sq. ft. facility with 80+ tailors working steadfastly to ensure you get that perfect fit, delivered at the promised time.",
};

export const ATTIRE: Record<string, string> = {
  "wedding-suit": "Elegantly customised suits designed to make your big day unforgettable.",
  tuxedo: "Classic and sophisticated formalwear, perfect for black-tie events.",
  "aari-work": "Intricately embroidered suits featuring exquisite handcrafted detailing.",
  "indo-western": "A fusion of traditional elegance and modern style for a unique fashion statement.",
  sherwani: "Regal, embroidered attire that adds grandeur to weddings and special occasions.",
  bandhgala: "Traditional yet stylish long coat-style suit for a royal ethnic look.",
  bandi: "A traditional Nehru-style jacket that adds charm to ethnic outfits.",
  blazer: "Smart and stylish outerwear to enhance your formal and semi-formal looks.",
  safari: "Sleek, structured attire offering both style and comfort for professional settings.",
  waistcoat: "A refined layering piece that adds a touch of elegance to your outfit.",
};

export const FABRICS = {
  title: "Masters of fabric excellence",
  intro:
    "We blend tradition and innovation to curate luxurious fabrics that exude sophistication, comfort, and timeless appeal. From breathable textures to intricate weaves and stain-resistant materials, every fabric is chosen for its quality and character.",
  groups: [
    {
      key: "Blends",
      note: "The perfect blend of comfort, durability, and style.",
      items: [
        { t: "Wool blend", d: "A fine mix of wool and synthetic fibres for a rich look with added durability." },
        { t: "Italian wool", d: "Luxurious, breathable, and perfect for premium suits." },
        { t: "Terry rayon", d: "A wrinkle-resistant blend offering a smooth and stylish finish." },
        { t: "Poly wool", d: "Polyester and wool together for durability and comfort." },
        { t: "Cotton blend", d: "Lightweight, breathable, and great for casual and formal shirts." },
        { t: "Linen blend", d: "Perfect for summer wear, with a natural and airy feel." },
      ],
    },
    {
      key: "Weaves",
      note: "The weave decides a fabric’s texture, strength, and overall look.",
      items: [
        { t: "Twill", d: "A distinct diagonal pattern, adding durability and a soft drape." },
        { t: "Plain", d: "Simple and tightly woven, for a smooth and formal look." },
        { t: "Herringbone", d: "A V-shaped pattern, commonly used in premium suits." },
        { t: "Satin", d: "Luxurious and glossy, perfect for high-end shirtings." },
        { t: "Oxford", d: "Textured and durable, ideal for business shirts." },
        { t: "Chambray", d: "Like denim, but lightweight and breathable." },
      ],
    },
    {
      key: "Patterns",
      note: "From classic solids to patterns that define your style.",
      items: [
        { t: "Solids", d: "Timeless and versatile, ideal for formal and professional wear." },
        { t: "Stripes", d: "A sharp, elongated look, great for business attire." },
        { t: "Checks", d: "Bold and stylish, perfect for casual and semi-formal wear." },
        { t: "Houndstooth", d: "Classic and sophisticated, great for suits and blazers." },
        { t: "Jacquard", d: "Intricate woven patterns for a luxurious feel." },
        { t: "Dobby", d: "Small geometric patterns that add a subtle texture." },
      ],
    },
    {
      key: "Brands",
      note: "Premium fabrics from top brands, locally and globally.",
      items: [
        { t: "Raymond", d: "One of India’s most trusted suiting fabric brands." },
        { t: "Linen Club", d: "A leading name in pure linen fabrics for shirts and suits." },
        { t: "Arvind Mills", d: "High-quality cotton and poly-blend fabrics for stylish attire." },
        { t: "Soktas", d: "Internationally renowned for luxurious shirting fabrics." },
        { t: "Birla Century", d: "A trusted name for finely crafted formal wear fabrics." },
        { t: "Mizaj Exclusive", d: "Our in-house selection of premium imported fabrics." },
      ],
    },
  ],
};

export interface Store {
  city: string;
  area: string;
  address?: string;
  phone?: string;
  hours?: string;
  map?: string;
  url?: string;
  /** storefront photo in public/images/stores */
  photo?: string;
}

export const STORE_LIST: Store[] = [
  { city: "Chennai", area: "Parry's", address: "171, Angappa Naicken St, near Mamoor masjid, Mannadi, George Town, Chennai 600001", phone: "+91 99626 37362", hours: "Mon – Sun, 10:30 AM – 8:30 PM", map: "https://maps.app.goo.gl/yuwVmq8zrDU9dqQ19", url: "https://www.mizaj.com/stores/parrys/", photo: "parrys" },
  { city: "Chennai", area: "T. Nagar", address: "Old No. 96 / New 74, Gopathi Narayanaswami Chetty Rd, T. Nagar, Chennai 600017", phone: "+91 81487 11335", hours: "Mon – Sun, 10:30 AM – 9:00 PM · Fri 10:30 AM – 12:45 PM, 2:30 PM – 9:30 PM", map: "https://maps.app.goo.gl/MyPtS9mwDcP8bjXA9", url: "https://www.mizaj.com/stores/t-nagar/", photo: "tnagar" },
  { city: "Chennai", area: "Pallavaram", address: "Grand Galada Mall, Tirusulam, SH 48, Arumalai Chavadi, Pallavaram, Chennai 600043", phone: "+91 90436 13190", hours: "Mon – Sun, 10:30 AM – 8:30 PM" },
  { city: "Chennai", area: "Chromepet", phone: "+91 81441 10110", map: "https://maps.app.goo.gl/G3QtfJrFCHhE3UAe7", url: "https://www.mizaj.com/chromepet-chennai", photo: "chromepet" },
  { city: "Chennai", area: "Anna Nagar", phone: "+91 89258 75680", map: "https://maps.app.goo.gl/tpTk5kKbtmDYPTwq5", url: "https://www.mizaj.com/stores/anna-nagar/" },
  { city: "Coimbatore", area: "Cross Cut Road", address: "No 2, Cross Cut Rd, opp. PSR, Peranaidu Layout, Ram Nagar, Coimbatore 641009", phone: "+91 73050 85362", hours: "Mon – Sun, 10:30 AM – 8:30 PM", map: "https://maps.app.goo.gl/hqN9WDK45ECHfMLG6", url: "https://www.mizaj.com/stores/coimbatore/", photo: "coimbatore" },
  { city: "Coimbatore", area: "R.S. Puram", phone: "+91 98400 49700", url: "https://www.mizaj.com/stores/r-s-puram-coimbatore/" },
  { city: "Bengaluru", area: "Jayanagar", phone: "+91 81441 10110", map: "https://maps.app.goo.gl/uDYVDJRbPeECRhy38", url: "https://www.mizaj.com/stores/bengaluru/" },
  { city: "Madurai", area: "KK Nagar", address: "19/7, Ayyanar Nagar, near Nilan Square, 80 Feet Rd, KK Nagar, Madurai 625020", phone: "+91 81441 10110", hours: "Mon – Sun, 10:30 AM – 9:00 PM · Fri 10:30 AM – 12:30 PM, 2:00 PM – 8:30 PM", map: "https://maps.app.goo.gl/1ofqgicD6xUKSx2Q7", url: "https://www.mizaj.com/stores/madurai/", photo: "madurai" },
  { city: "Salem", area: "Omalur Main Road", phone: "+91 98400 50300", map: "https://maps.app.goo.gl/HFhr3FKHUhuouQDF7", url: "https://www.mizaj.com/stores/salem/", photo: "salem" },
  { city: "Trichy", area: "New Karur Bypass Road", address: "Shop No 3, New Karur Bypass Rd, Annamalai Nagar, Tiruchirappalli 620018", phone: "+91 81441 10110", hours: "Mon – Sun, 10:00 AM – 9:00 PM", map: "https://maps.app.goo.gl/XY7vAoCs1AZqoX4Q6", url: "https://www.mizaj.com/stores/trichy/", photo: "trichy" },
  { city: "Tirunelveli", area: "Vannarpettai", phone: "+91 81441 10110", map: "https://maps.app.goo.gl/Pp7nihSgbL5fi3su6", url: "https://www.mizaj.com/stores/tirunelveli/", photo: "tirunelveli" },
  { city: "Dubai", area: "Deira", url: "https://www.mizaj.ae/", photo: "dubai" },
  { city: "United Kingdom", area: "Mizaj UK", url: "https://www.mizaj.uk/" },
];

export const STORE_NOTE =
  "Each store spans about 2,500 sq. ft. with over 10,000 fabrics to choose from, for daily wear, formal events and grand celebrations.";

/** Google reviews shown on mizaj.com's testimonials block (Trustindex widget), copied word for word. */
export const REVIEWS = [
  { name: "Raja Vignesh", text: "Excellent place to get your suit for wedding. Shankar especially made sure the fit perfectly suited me. Thanks a lot ! You guys made sure the day was special and on time." },
  { name: "buvaanesh radjavelou", text: "Very nice work by the professionals here!" },
  { name: "Thirisha V", text: "The customer service is so good (Ajmal)" },
  { name: "Vimal Prabu", text: "Nice and good" },
];

/** The Mizaj YouTube Short shown beside the reviews on mizaj.com */
export const REVIEW_SHORT = { id: "uPhRJA1Trlo", title: "How to choose the right Fabrics" };

export const BLOGS = [
  { t: "Wedding Suits in Trichy: Your Guide To The Best Place To Buy Suits For Every Occasion", tag: "Wedding suits", url: "https://www.mizaj.com/wedding-suits-in-trichy-your-guide-to-the-best-place-to-buy-suits-for-every-occasion/" },
  { t: "The Ultimate Guide to Wedding Suits in Madurai: Where Tradition Meets Elegance", tag: "Wedding suits", url: "https://www.mizaj.com/the-ultimate-guide-to-wedding-suits-in-madurai-where-tradition-meets-elegance/" },
  { t: "How to Buy the Perfect Wedding Suit in 2025: The Ultimate Guide", tag: "Wedding suits", url: "https://www.mizaj.com/how-to-buy-the-perfect-wedding-suit-in-2025-the-ultimate-guide/" },
  { t: "Custom-Tailored Wedding Suits vs. Readymade Suits: Understanding the Difference", tag: "Tailoring", url: "https://www.mizaj.com/custom-tailored-wedding-suits-vs-readymade-suits-understanding-the-difference/" },
  { t: "Unveiling the Essence of The Perfect Groom’s Ensemble: Expert Styling Tips from Mizaj", tag: "Styling", url: "https://www.mizaj.com/unveiling-the-essence-of-the-perfect-grooms-ensemble-expert-styling-tips-from-mizaj/" },
  { t: "Decoding Suit and Tuxedo Suit for Men: Understanding the Key Differences", tag: "Styling", url: "https://www.mizaj.com/decoding-suit-and-tuxedo-suit-for-men-understanding-the-key-differences/" },
  { t: "Two-Piece or Three-Piece: Mastering the Art of Suit Styling", tag: "Styling", url: "https://www.mizaj.com/two-piece-or-three-piece-mastering-the-art-of-suit-styling/" },
  { t: "Grand Galada Mall: The Perfect Venue for Wedding Shopping", tag: "Stores", url: "https://www.mizaj.com/mizaj-men-perfect-wedding-suits-at-grand-galada-mall/" },
  { t: "The Perfect Men’s Wedding Suits in Mizaj Coimbatore", tag: "Stores", url: "https://www.mizaj.com/the-perfect-mens-wedding-suits-in-coimbatore/" },
  { t: "How to Choose a Fabric for Your Custom-made Suit", tag: "Fabrics", url: "https://www.mizaj.com/how-to-choose-a-fabric-for-your-custom-made-suit/" },
  { t: "A Groom’s Guide: How to Choose a Dapper Wedding Collection", tag: "Styling", url: "https://www.mizaj.com/a-grooms-guide-how-to-choose-a-dapper-wedding-collection/" },
  { t: "Why are Mizaj’s custom-tailored suits a cut above the rest?", tag: "Tailoring", url: "https://www.mizaj.com/why-are-mizaj-custom-tailored-suits-a-cut-above-the-rest/" },
  { t: "Make your wedding special with bespoke wedding suits from Mizaj", tag: "Wedding suits", url: "https://www.mizaj.com/make-your-wedding-special-with-bespoke-wedding-suits-from-mizaj/" },
  { t: "Where to find the best bespoke suits for men?", tag: "Tailoring", url: "https://www.mizaj.com/where-to-find-the-best-bespoke-suits-for-men/" },
  { t: "Looking for the best wedding suits in Chennai: Here’s what you need to know!", tag: "Wedding suits", url: "https://www.mizaj.com/looking-for-the-best-wedding-suits-in-chennai-heres-what-you-need-to-know/" },
];

export const FAQ = [
  { q: "What is Mizaj?", a: "Mizaj is a premium custom-made suits and ethnic wear brand specializing in wedding suits, tuxedos, sherwanis, blazers, and more. We provide a perfect fit with high-quality fabrics and expert craftsmanship." },
  { q: "Where are Mizaj stores located?", a: "Chennai (Parry's, T. Nagar, Pallavaram, Chromepet, Anna Nagar), Coimbatore (Cross Cut Road, R.S. Puram), Bengaluru, Madurai, Salem, Trichy, Tirunelveli, Dubai and the United Kingdom." },
  { q: "Does Mizaj offer ready-made suits?", a: "No, Mizaj focuses on 100% customized suits and attire, tailored to individual preferences." },
  { q: "Can I customize my suit completely?", a: "Yes! You can choose the fabric, fit, lapels, buttons, lining, monogram, and more to create a unique style." },
  { q: "Can I provide my own fabric for stitching?", a: "Currently, Mizaj only works with our curated selection of premium fabrics to ensure quality and durability." },
  { q: "How long does it take to get my suit?", a: "Custom suits usually take 5–14 days, but express services are available for urgent orders." },
];
