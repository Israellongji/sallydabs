import type {
  BusinessSettings,
  GalleryItem,
  NewsPost,
  Product,
} from "@/types/database";

export const INSTAGRAM_URL =
  "https://www.instagram.com/tf_natures_foods?fqnt=a2ZrZno1Y2czcnNq";

export interface VideoReelItem {
  id: string;
  title: string;
  caption: string;
  src: string;
  poster: string;
}

export const DEFAULT_SETTINGS: BusinessSettings = {
  id: "default",
  business_name: "SallyDabs (Nature's Foods)",
  ceo_name: "Salome Best (Sally)",
  ceo_bio:
    "Born and raised in Jos, Plateau State, Salome Best (popularly known as Sally) holds a B.Sc. in Biochemistry from the University of Jos and an M.Sc. in Biotechnology from the Nigerian Defence Academy (NDA), Kaduna. Combining her scientific background with her passion for wholesome nutrition, she founded SallyDabs after discovering the potential of pure Dabino processing from a cousin visiting Jos. A dedicated Nestlé professional, proud member of Koinonia Global Ministry, lover of gold jewelry, and devoted cousin to Pamela, Sally pours her heart into helping over 200 happy customers live healthier lives.",
  ceo_image_url: "/images/sally1.jpg",
  bank_name: "Zenith Bank / Access Bank (Configure in Admin Settings)",
  account_name: "SallyDabs / Salome Best",
  account_number: "0000000000",
  tin_number: "",
  entity_type: "sole_proprietor",
  annual_rent_ngn: 0,
  annual_pension_ngn: 0,
  vat_registered: false,
};

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: "prod-syrup-500",
    slug: "date-syrup-500g-jar",
    name: "Nature's Pure Date Syrup — Classic Glass Jar",
    category: "syrup",
    unit_label: "500g Glass Jar (Bottle)",
    description:
      "100% natural Phoenix dactylifera date syrup made solely from sun-ripened dates and pure water. Zero refined sugar, zero preservatives. Rich caramel notes perfect for pancakes, tea, smoothies, and baking.",
    price_ngn: 7000,
    cost_ngn: 3200,
    image_url: "/images/IMG_5157.jpg",
    is_active: true,
    sort_order: 1,
  },
  {
    id: "prod-syrup-100",
    slug: "date-syrup-100ml-squeeze",
    name: "Nature's Pure Date Syrup — Travel Squeeze Bottle",
    category: "syrup",
    unit_label: "100ml Squeeze Bottle",
    description:
      "Convenient pocket-friendly 100ml squeeze bottle of our signature 100% organic Dabino date syrup. Easy-pour cap for breakfast tables, lunchboxes, and travel.",
    price_ngn: 1400,
    cost_ngn: 700,
    image_url: "/images/syrup-family-bottles.jpg",
    is_active: true,
    sort_order: 2,
  },
  {
    id: "prod-powder-500",
    slug: "date-powder-500g-pouch",
    name: "Nature's Certified Organic Dates Powder (Dabino)",
    category: "powder",
    unit_label: "500g Stand-Up Pouch (Pack)",
    description:
      "Finely milled, 100% pure dehydrated dates powder (Dabino). Naturally sweet, fiber-rich whole-food sugar replacement for pap (ogi), oatmeal, baby cereals, pastries, and spiced lattes.",
    price_ngn: 5000,
    cost_ngn: 2300,
    image_url: "/images/date-powder-pouch.jpg",
    is_active: true,
    sort_order: 3,
  },
  {
    id: "prod-combo-duo",
    slug: "sallydabs-wellness-combo",
    name: "SallyDabs Kitchen Duo (Syrup Jar + Powder Pouch)",
    category: "bundle",
    unit_label: "Combo Pack (1 Jar + 1 Pack)",
    description:
      "The complete natural sweetener pantry set: one 500g glass jar of Nature's Date Syrup paired with one 500g stand-up pouch of Organic Dates Powder.",
    price_ngn: 10000,
    cost_ngn: 5200,
    image_url: "/images/outdoor-showcase.jpg",
    is_active: true,
    sort_order: 4,
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: "gal-new-1",
    title: "Date Syrup Surrounded by Fresh Dabino",
    caption: "Nature's Date Syrup glass jar nestled among fresh ripe yellow and red dates.",
    category: "products",
    image_url: "/images/IMG_5157.jpg",
    sort_order: 1,
    is_visible: true,
  },
  {
    id: "gal-new-2",
    title: "Pure Phoenix Dactylifera Craft",
    caption: "Close-up of our sealed Nature's Date Syrup bottle and harvest-fresh dates.",
    category: "products",
    image_url: "/images/IMG_5158.jpg",
    sort_order: 2,
    is_visible: true,
  },
  {
    id: "gal-new-3",
    title: "Wholesome Morning Bowl with Date Powder",
    caption: "Warm breakfast bowl topped with SallyDabs Date Powder, milk, and fresh strawberries.",
    category: "lifestyle",
    image_url: "/images/IMG_5159.jpg",
    sort_order: 3,
    is_visible: true,
  },
  {
    id: "gal-1",
    title: "Nature's Date Syrup Glass Jars",
    caption: "Freshly sealed jars alongside whole Dabino dates.",
    category: "products",
    image_url: "/images/syrup-jars-dates.jpg",
    sort_order: 4,
    is_visible: true,
  },
  {
    id: "gal-2",
    title: "Certified Organic Dates Powder",
    caption: "Our signature green stand-up pouch — no additives, no preservatives.",
    category: "products",
    image_url: "/images/date-powder-pouch.jpg",
    sort_order: 5,
    is_visible: true,
  },
  {
    id: "gal-3",
    title: "Full Syrup Family Lineup",
    caption: "Available in classic 500g glass jars and handy 100ml squeeze bottles.",
    category: "products",
    image_url: "/images/syrup-family-bottles.jpg",
    sort_order: 6,
    is_visible: true,
  },
  {
    id: "gal-4",
    title: "Golden Drizzle Over Pancakes",
    caption: "Rich natural caramel flavour without a single grain of refined sugar.",
    category: "lifestyle",
    image_url: "/images/hero-drizzle.jpg",
    sort_order: 7,
    is_visible: true,
  },
  {
    id: "gal-5",
    title: "Velvety Dabino Date Powder",
    caption: "Fine-milled date sugar ready for morning tea, lattes, and baking.",
    category: "lifestyle",
    image_url: "/images/date-powder-bowl.jpg",
    sort_order: 8,
    is_visible: true,
  },
  {
    id: "gal-6",
    title: "Sun-Ripened Dates Harvest",
    caption: "Carefully selected Phoenix dactylifera dates — the sole ingredient.",
    category: "kitchen",
    image_url: "/images/dates-harvest.jpg",
    sort_order: 9,
    is_visible: true,
  },
  {
    id: "gal-7",
    title: "Outdoor Product Showcase",
    caption: "TF Nature's Foods — crafted proudly in Nigeria.",
    category: "events",
    image_url: "/images/outdoor-showcase.jpg",
    sort_order: 10,
    is_visible: true,
  },
  {
    id: "gal-8",
    title: "Nutrition & Purity Promise",
    caption: "Dates & Water only — rich in potassium, dietary fiber, and natural antioxidants.",
    category: "products",
    image_url: "/images/syrup-nutrition-label.jpg",
    sort_order: 11,
    is_visible: true,
  },
];

const REELS_STORAGE_BASE = `${(
  process.env.NEXT_PUBLIC_SUPABASE_URL ||
  "https://ygfdwmipjhdrqoxqgoui.supabase.co"
).replace(/\/$/, "")}/storage/v1/object/public/media/reels`;

export const DEFAULT_VIDEOS: VideoReelItem[] = [
  {
    id: "vid-1",
    title: "Inside the SallyDabs Kitchen",
    caption: "Watch how our 100% pure Dabino Date Syrup is crafted and bottled.",
    src: `${REELS_STORAGE_BASE}/sallydabs-reel-1.mp4`,
    poster: "/images/IMG_5157.jpg",
  },
  {
    id: "vid-2",
    title: "Thick, Rich Caramel Texture",
    caption: "Zero added sugar, zero preservatives — pure natural date goodness.",
    src: `${REELS_STORAGE_BASE}/sallydabs-reel-2.mp4`,
    poster: "/images/hero-drizzle.jpg",
  },
  {
    id: "vid-3",
    title: "Everyday Ways to Enjoy Date Powder",
    caption: "Swirl into breakfast bowls, pap, smoothies, and healthy bakes.",
    src: `${REELS_STORAGE_BASE}/sallydabs-reel-3.mp4`,
    poster: "/images/IMG_5159.jpg",
  },
  {
    id: "vid-4",
    title: "From Whole Dates to Your Table",
    caption: "Fresh batches inspected and sealed by Salome Best (Sally).",
    src: `${REELS_STORAGE_BASE}/sallydabs-reel-4.mp4`,
    poster: "/images/IMG_5158.jpg",
  },
  {
    id: "vid-5",
    title: "Pantry & Packaging Showcase",
    caption: "Glass jars, 100ml travel squeeze bottles, and 500g organic pouches.",
    src: `${REELS_STORAGE_BASE}/sallydabs-reel-5.mp4`,
    poster: "/images/outdoor-showcase.jpg",
  },
  {
    id: "vid-6",
    title: "Customer Favorites & Serving Ideas",
    caption: "How families across Nigeria sweeten meals naturally with SallyDabs.",
    src: `${REELS_STORAGE_BASE}/sallydabs-reel-6.mp4`,
    poster: "/images/syrup-family-bottles.jpg",
  },
  {
    id: "vid-7",
    title: "Nature's Dabino Quality Promise",
    caption: "Behind the scenes with SallyDabs (Nature's Foods).",
    src: `${REELS_STORAGE_BASE}/sallydabs-reel-7.mp4`,
    poster: "/images/date-powder-pouch.jpg",
  },
];

export const DEFAULT_NEWS: NewsPost[] = [
  {
    id: "news-1",
    slug: "welcome-to-sallydabs-online",
    title: "SallyDabs Launches Direct Online Ordering Across Nigeria",
    excerpt:
      "Order Nature's Pure Date Syrup and Certified Organic Dates Powder directly from our kitchen to your doorstep.",
    content:
      "We are thrilled to unveil the new SallyDabs digital storefront! Whether you are stocking your family pantry with our 500g glass jars of pure Dabino syrup, grabbing our handy 100ml squeeze bottles, or baking with our finely milled Dates Powder, placing an order takes less than a minute.\n\nEvery batch is lovingly prepared under the watchful care of our founder, Salome Best (Sally), ensuring 100% pure dates with zero refined sugar, zero artificial colours, and zero preservatives.",
    cover_image: "/images/outdoor-showcase.jpg",
    published: true,
    published_at: "2026-11-25T10:00:00Z",
  },
  {
    id: "news-2",
    slug: "why-switch-from-refined-sugar-to-dabino",
    title: "5 Everyday Ways to Replace Refined Sugar with Date Syrup & Powder",
    excerpt:
      "From morning pap and pancakes to smoothies and cakes, discover how Dabino transforms your daily meals.",
    content:
      "Refined white sugar adds empty calories without nutrients. Our pure Date Syrup and Date Powder retain the natural potassium, iron, magnesium, and dietary fiber of whole Phoenix dactylifera dates.\n\n1. Swirl Date Syrup over warm pancakes, waffles, or yoghurt.\n2. Stir a spoonful of Date Powder into children's pap (ogi), custard, or oatmeal.\n3. Sweeten zobo, smoothies, and iced coffee with zero bitterness.\n4. Bake healthier banana bread and chin-chin using Date Powder 1:1 for brown sugar.\n5. Drizzle over roasted plantain or fruit bowls for a gourmet finish.",
    cover_image: "/images/hero-drizzle.jpg",
    published: true,
    published_at: "2026-11-18T10:00:00Z",
  },
];
