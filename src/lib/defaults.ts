import type {
  BusinessSettings,
  GalleryItem,
  NewsPost,
  Product,
} from "@/types/database";

export const DEFAULT_SETTINGS: BusinessSettings = {
  id: "default",
  business_name: "SallyDabs (Nature's Foods)",
  ceo_name: "Salome Best (Sally)",
  ceo_bio:
    "Salome Best — popularly known as Sally — founded SallyDabs from her passion for wholesome, unrefined Nigerian nutrition. Combining her nickname Sally with Dabino (the Hausa word for Dates), she crafts 100% pure, additive-free Date Syrup and Date Powder for families across Nigeria and beyond.",
  ceo_image_url: "/images/ceo-portrait.jpg",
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
    price_ngn: 4500,
    cost_ngn: 2100,
    image_url: "/images/syrup-jars-dates.jpg",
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
    price_ngn: 1800,
    cost_ngn: 850,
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
    price_ngn: 4000,
    cost_ngn: 1800,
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
    price_ngn: 8000,
    cost_ngn: 3900,
    image_url: "/images/outdoor-showcase.jpg",
    is_active: true,
    sort_order: 4,
  },
];

export const DEFAULT_GALLERY: GalleryItem[] = [
  {
    id: "gal-1",
    title: "Nature's Date Syrup Glass Jars",
    caption: "Freshly sealed jars alongside whole Dabino dates.",
    category: "products",
    image_url: "/images/syrup-jars-dates.jpg",
    sort_order: 1,
    is_visible: true,
  },
  {
    id: "gal-2",
    title: "Certified Organic Dates Powder",
    caption: "Our signature green stand-up pouch — no additives, no preservatives.",
    category: "products",
    image_url: "/images/date-powder-pouch.jpg",
    sort_order: 2,
    is_visible: true,
  },
  {
    id: "gal-3",
    title: "Full Syrup Family Lineup",
    caption: "Available in classic 500g glass jars and handy 100ml squeeze bottles.",
    category: "products",
    image_url: "/images/syrup-family-bottles.jpg",
    sort_order: 3,
    is_visible: true,
  },
  {
    id: "gal-4",
    title: "Golden Drizzle Over Pancakes",
    caption: "Rich natural caramel flavour without a single grain of refined sugar.",
    category: "lifestyle",
    image_url: "/images/hero-drizzle.jpg",
    sort_order: 4,
    is_visible: true,
  },
  {
    id: "gal-5",
    title: "Velvety Dabino Date Powder",
    caption: "Fine-milled date sugar ready for morning tea, lattes, and baking.",
    category: "lifestyle",
    image_url: "/images/date-powder-bowl.jpg",
    sort_order: 5,
    is_visible: true,
  },
  {
    id: "gal-6",
    title: "Sun-Ripened Dates Harvest",
    caption: "Carefully selected Phoenix dactylifera dates — the sole ingredient.",
    category: "kitchen",
    image_url: "/images/dates-harvest.jpg",
    sort_order: 6,
    is_visible: true,
  },
  {
    id: "gal-7",
    title: "Outdoor Product Showcase",
    caption: "TF Nature's Foods — crafted proudly in Nigeria.",
    category: "events",
    image_url: "/images/outdoor-showcase.jpg",
    sort_order: 7,
    is_visible: true,
  },
  {
    id: "gal-8",
    title: "Nutrition & Purity Promise",
    caption: "Dates & Water only — rich in potassium, dietary fiber, and natural antioxidants.",
    category: "products",
    image_url: "/images/syrup-nutrition-label.jpg",
    sort_order: 8,
    is_visible: true,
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
