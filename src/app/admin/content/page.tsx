"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import {
  ImageIcon,
  Newspaper,
  Package,
  Plus,
  Save,
  Settings,
  Trash2,
} from "lucide-react";
import { AdminShell } from "@/components/admin/AdminShell";
import {
  createBrowserSupabaseClient,
  isSupabaseConfigured,
} from "@/lib/supabase/client";
import {
  DEFAULT_GALLERY,
  DEFAULT_NEWS,
  DEFAULT_PRODUCTS,
  DEFAULT_SETTINGS,
} from "@/lib/defaults";
import { formatDateShort, formatNaira, slugify } from "@/lib/format";
import type {
  BusinessSettings,
  GalleryItem,
  NewsPost,
  Product,
  ProductCategory,
} from "@/types/database";

type Tab = "news" | "gallery" | "products" | "settings";

export default function AdminContentPage() {
  const [tab, setTab] = useState<Tab>("news");
  const [news, setNews] = useState<NewsPost[]>(DEFAULT_NEWS);
  const [gallery, setGallery] = useState<GalleryItem[]>(DEFAULT_GALLERY);
  const [products, setProducts] = useState<Product[]>(DEFAULT_PRODUCTS);
  const [settings, setSettings] = useState<BusinessSettings>(DEFAULT_SETTINGS);
  const [savedMsg, setSavedMsg] = useState<string | null>(null);

  // News Form
  const [newsTitle, setNewsTitle] = useState("");
  const [newsExcerpt, setNewsExcerpt] = useState("");
  const [newsContent, setNewsContent] = useState("");
  const [newsImage, setNewsImage] = useState("/images/outdoor-showcase.jpg");

  // Gallery Form
  const [galTitle, setGalTitle] = useState("");
  const [galCaption, setGalCaption] = useState("");
  const [galCategory, setGalCategory] = useState("products");
  const [galUrl, setGalUrl] = useState("/images/syrup-jars-dates.jpg");

  // Product Form
  const [prodName, setProdName] = useState("");
  const [prodCat, setProdCat] = useState<ProductCategory>("syrup");
  const [prodUnit, setProdUnit] = useState("500g Glass Jar");
  const [prodPrice, setProdPrice] = useState(4500);
  const [prodCost, setProdCost] = useState(2100);
  const [prodDesc, setProdDesc] = useState("");
  const [prodImg, setProdImg] = useState("/images/syrup-jars-dates.jpg");

  useEffect(() => {
    if (!isSupabaseConfigured()) return;
    const supabase = createBrowserSupabaseClient();
    if (!supabase) return;

    Promise.all([
      supabase
        .from("news_posts")
        .select("*")
        .order("published_at", { ascending: false }),
      supabase
        .from("gallery_items")
        .select("*")
        .order("sort_order", { ascending: true }),
      supabase.from("products").select("*").order("sort_order", { ascending: true }),
      supabase
        .from("business_settings")
        .select("*")
        .eq("id", "default")
        .maybeSingle(),
    ]).then(([nRes, gRes, pRes, sRes]) => {
      if (nRes.data && nRes.data.length > 0) setNews(nRes.data as NewsPost[]);
      if (gRes.data && gRes.data.length > 0) setGallery(gRes.data as GalleryItem[]);
      if (pRes.data && pRes.data.length > 0) setProducts(pRes.data as Product[]);
      if (sRes.data) setSettings(sRes.data as BusinessSettings);
    });
  }, []);

  function flash(msg: string) {
    setSavedMsg(msg);
    setTimeout(() => setSavedMsg(null), 3500);
  }

  async function addNewsPost(e: React.FormEvent) {
    e.preventDefault();
    if (!newsTitle.trim()) return;
    const payload = {
      slug: `${slugify(newsTitle)}-${Date.now().toString().slice(-4)}`,
      title: newsTitle.trim(),
      excerpt: newsExcerpt.trim(),
      content: newsContent.trim(),
      cover_image: newsImage.trim() || "/images/outdoor-showcase.jpg",
      published: true,
      published_at: new Date().toISOString(),
    };
    const supabase = createBrowserSupabaseClient();
    if (supabase) {
      const { data } = await supabase
        .from("news_posts")
        .insert(payload)
        .select("*")
        .single();
      if (data) setNews((prev) => [data as NewsPost, ...prev]);
    } else {
      setNews((prev) => [{ ...payload, id: `news-${Date.now()}` }, ...prev]);
    }
    setNewsTitle("");
    setNewsExcerpt("");
    setNewsContent("");
    flash("News article published!");
  }

  async function toggleNewsPublish(post: NewsPost) {
    const next = !post.published;
    setNews((prev) =>
      prev.map((p) => (p.id === post.id ? { ...p, published: next } : p))
    );
    const supabase = createBrowserSupabaseClient();
    if (supabase && !post.id.startsWith("news-")) {
      await supabase
        .from("news_posts")
        .update({ published: next })
        .eq("id", post.id);
    }
  }

  async function deleteNews(id: string) {
    if (!confirm("Delete this news article?")) return;
    setNews((prev) => prev.filter((p) => p.id !== id));
    const supabase = createBrowserSupabaseClient();
    if (supabase && !id.startsWith("news-")) {
      await supabase.from("news_posts").delete().eq("id", id);
    }
  }

  async function addGalleryItem(e: React.FormEvent) {
    e.preventDefault();
    if (!galTitle.trim() || !galUrl.trim()) return;
    const payload = {
      title: galTitle.trim(),
      caption: galCaption.trim(),
      category: galCategory,
      image_url: galUrl.trim(),
      sort_order: gallery.length + 1,
      is_visible: true,
    };
    const supabase = createBrowserSupabaseClient();
    if (supabase) {
      const { data } = await supabase
        .from("gallery_items")
        .insert(payload)
        .select("*")
        .single();
      if (data) setGallery((prev) => [...prev, data as GalleryItem]);
    } else {
      setGallery((prev) => [...prev, { ...payload, id: `gal-${Date.now()}` }]);
    }
    setGalTitle("");
    setGalCaption("");
    flash("Gallery photo added!");
  }

  async function deleteGalleryItem(id: string) {
    if (!confirm("Remove this gallery photo?")) return;
    setGallery((prev) => prev.filter((g) => g.id !== id));
    const supabase = createBrowserSupabaseClient();
    if (supabase && !id.startsWith("gal-")) {
      await supabase.from("gallery_items").delete().eq("id", id);
    }
  }

  async function updateProductPrice(product: Product, newPrice: number) {
    setProducts((prev) =>
      prev.map((p) => (p.id === product.id ? { ...p, price_ngn: newPrice } : p))
    );
    const supabase = createBrowserSupabaseClient();
    if (supabase && !product.id.startsWith("prod-")) {
      await supabase
        .from("products")
        .update({ price_ngn: newPrice })
        .eq("id", product.id);
    }
    flash(`Updated price for ${product.name}`);
  }

  async function addProduct(e: React.FormEvent) {
    e.preventDefault();
    if (!prodName.trim()) return;
    const payload = {
      slug: `${slugify(prodName)}-${Date.now().toString().slice(-3)}`,
      name: prodName.trim(),
      category: prodCat,
      unit_label: prodUnit.trim(),
      description: prodDesc.trim(),
      price_ngn: Number(prodPrice),
      cost_ngn: Number(prodCost),
      image_url: prodImg.trim() || "/images/syrup-jars-dates.jpg",
      is_active: true,
      sort_order: products.length + 1,
    };
    const supabase = createBrowserSupabaseClient();
    if (supabase) {
      const { data } = await supabase
        .from("products")
        .insert(payload)
        .select("*")
        .single();
      if (data) setProducts((prev) => [...prev, data as Product]);
    } else {
      setProducts((prev) => [...prev, { ...payload, id: `prod-${Date.now()}` }]);
    }
    setProdName("");
    setProdDesc("");
    flash("Product added to public catalog!");
  }

  async function saveBusinessSettings(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createBrowserSupabaseClient();
    if (supabase) {
      await supabase
        .from("business_settings")
        .upsert({ ...settings, id: "default", updated_at: new Date().toISOString() });
    }
    flash("Business, CEO & Bank Settings saved!");
  }

  return (
    <AdminShell
      title="Public Website & Content Manager"
      subtitle="Update News articles, Gallery photos, Product pricing, CEO profile & Invoice bank details"
    >
      {savedMsg && (
        <div className="mb-4 rounded-2xl border border-[#155724]/30 bg-[#f1f8f2] px-4 py-3 text-xs font-semibold text-[#155724]">
          {savedMsg}
        </div>
      )}

      <div className="mb-6 flex flex-wrap gap-2">
        {(
          [
            { key: "news", label: "News & Updates", icon: Newspaper },
            { key: "gallery", label: "Gallery Photos", icon: ImageIcon },
            { key: "products", label: "Products & Prices", icon: Package },
            { key: "settings", label: "CEO, Bank & Tax Settings", icon: Settings },
          ] as const
        ).map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={`inline-flex items-center gap-2 rounded-full px-4 py-2 text-xs font-semibold transition ${
              tab === t.key
                ? "bg-[#155724] text-white"
                : "border border-[#dfd2be] bg-white text-[#4a3b30]"
            }`}
          >
            <t.icon className="h-3.5 w-3.5" />
            {t.label}
          </button>
        ))}
      </div>

      {tab === "news" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={addNewsPost}
            className="rounded-3xl border border-[#e4d8c4] bg-white p-6 shadow-sm lg:col-span-5 space-y-4 h-fit"
          >
            <h2 className="font-serif-display text-xl font-bold text-[#1F1610]">
              Publish News / Recipe Post
            </h2>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Headline *
              </label>
              <input
                type="text"
                required
                value={newsTitle}
                onChange={(e) => setNewsTitle(e.target.value)}
                placeholder="e.g. New Stockist Now Open in Abuja!"
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Short Summary
              </label>
              <input
                type="text"
                value={newsExcerpt}
                onChange={(e) => setNewsExcerpt(e.target.value)}
                placeholder="1-2 sentence preview shown on homepage"
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Cover Image Path / URL
              </label>
              <input
                type="text"
                value={newsImage}
                onChange={(e) => setNewsImage(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Full Article Content *
              </label>
              <textarea
                rows={5}
                required
                value={newsContent}
                onChange={(e) => setNewsContent(e.target.value)}
                placeholder="Write your announcement, customer story, or recipe..."
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#155724] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              Publish Article
            </button>
          </form>

          <div className="rounded-3xl border border-[#e4d8c4] bg-white p-6 shadow-sm lg:col-span-7 space-y-3">
            <h2 className="font-serif-display text-xl font-bold text-[#1F1610]">
              Published Articles ({news.length})
            </h2>
            {news.map((post) => (
              <div
                key={post.id}
                className="flex items-start justify-between gap-4 rounded-2xl border border-[#efe7da] bg-[#FDFBF7] p-4"
              >
                <div>
                  <span className="text-[11px] font-semibold text-[#C87D20]">
                    {formatDateShort(post.published_at)}
                  </span>
                  <h3 className="text-sm font-bold text-[#1F1610]">{post.title}</h3>
                  <p className="mt-1 text-xs text-[#645549]">{post.excerpt}</p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <button
                    type="button"
                    onClick={() => toggleNewsPublish(post)}
                    className={`rounded-full px-3 py-1 text-[11px] font-bold ${
                      post.published
                        ? "bg-emerald-100 text-emerald-800"
                        : "bg-gray-200 text-gray-700"
                    }`}
                  >
                    {post.published ? "Live" : "Draft"}
                  </button>
                  <button
                    type="button"
                    onClick={() => deleteNews(post.id)}
                    className="rounded-full p-1 text-[#8c7a6b] hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "gallery" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={addGalleryItem}
            className="rounded-3xl border border-[#e4d8c4] bg-white p-6 shadow-sm lg:col-span-4 space-y-4 h-fit"
          >
            <h2 className="font-serif-display text-xl font-bold text-[#1F1610]">
              Add Gallery Photo
            </h2>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Title *
              </label>
              <input
                type="text"
                required
                value={galTitle}
                onChange={(e) => setGalTitle(e.target.value)}
                placeholder="e.g. Fresh Syrup Pour"
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Caption
              </label>
              <input
                type="text"
                value={galCaption}
                onChange={(e) => setGalCaption(e.target.value)}
                placeholder="Short description"
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Category
              </label>
              <select
                value={galCategory}
                onChange={(e) => setGalCategory(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              >
                <option value="products">Products</option>
                <option value="lifestyle">Lifestyle</option>
                <option value="kitchen">Kitchen &amp; Harvest</option>
                <option value="events">Events</option>
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Image URL or Path *
              </label>
              <input
                type="text"
                required
                value={galUrl}
                onChange={(e) => setGalUrl(e.target.value)}
                placeholder="https://... or /images/..."
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#155724] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              Add to Public Gallery
            </button>
          </form>

          <div className="grid gap-4 sm:grid-cols-2 md:grid-cols-3 lg:col-span-8">
            {gallery.map((item) => (
              <div
                key={item.id}
                className="overflow-hidden rounded-2xl border border-[#e4d8c4] bg-white shadow-sm"
              >
                <div className="relative h-40 bg-[#f8f3ea]">
                  <Image
                    src={item.image_url}
                    alt={item.title}
                    fill
                    className="object-cover"
                    sizes="300px"
                  />
                </div>
                <div className="p-3 flex items-start justify-between gap-2">
                  <div>
                    <p className="text-xs font-bold text-[#1F1610]">{item.title}</p>
                    <p className="text-[11px] text-[#645549]">{item.category}</p>
                  </div>
                  <button
                    type="button"
                    onClick={() => deleteGalleryItem(item.id)}
                    className="rounded-full p-1 text-[#8c7a6b] hover:text-red-600"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "products" && (
        <div className="grid gap-6 lg:grid-cols-12">
          <form
            onSubmit={addProduct}
            className="rounded-3xl border border-[#e4d8c4] bg-white p-6 shadow-sm lg:col-span-5 space-y-3.5 h-fit"
          >
            <h2 className="font-serif-display text-xl font-bold text-[#1F1610]">
              Add New Product / Pack Size
            </h2>
            <input
              type="text"
              required
              value={prodName}
              onChange={(e) => setProdName(e.target.value)}
              placeholder="Product Name"
              className="w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
            />
            <div className="grid grid-cols-2 gap-3">
              <select
                value={prodCat}
                onChange={(e) => setProdCat(e.target.value as ProductCategory)}
                className="rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              >
                <option value="syrup">Date Syrup</option>
                <option value="powder">Date Powder</option>
                <option value="bundle">Combo Bundle</option>
              </select>
              <input
                type="text"
                value={prodUnit}
                onChange={(e) => setProdUnit(e.target.value)}
                placeholder="Unit e.g. 1L Bottle"
                className="rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="text-[11px] font-semibold">Selling Price (₦)</label>
                <input
                  type="number"
                  value={prodPrice}
                  onChange={(e) => setProdPrice(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="text-[11px] font-semibold">Batch Cost (₦)</label>
                <input
                  type="number"
                  value={prodCost}
                  onChange={(e) => setProdCost(Number(e.target.value))}
                  className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
                />
              </div>
            </div>
            <input
              type="text"
              value={prodImg}
              onChange={(e) => setProdImg(e.target.value)}
              placeholder="Image URL (/images/...)"
              className="w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              value={prodDesc}
              onChange={(e) => setProdDesc(e.target.value)}
              placeholder="Product description..."
              className="w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
            />
            <button
              type="submit"
              className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-[#155724] px-5 py-2.5 text-sm font-semibold text-white"
            >
              <Plus className="h-4 w-4" />
              Add Product
            </button>
          </form>

          <div className="rounded-3xl border border-[#e4d8c4] bg-white p-6 shadow-sm lg:col-span-7 space-y-3">
            <h2 className="font-serif-display text-xl font-bold text-[#1F1610]">
              Storefront Catalog &amp; Pricing
            </h2>
            {products.map((p) => (
              <div
                key={p.id}
                className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-[#efe7da] bg-[#FDFBF7] p-4"
              >
                <div>
                  <p className="text-sm font-bold text-[#1F1610]">{p.name}</p>
                  <p className="text-xs text-[#645549]">
                    {p.unit_label} • Current: {formatNaira(p.price_ngn)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    defaultValue={p.price_ngn}
                    onBlur={(e) => {
                      const val = Number(e.target.value);
                      if (val > 0 && val !== p.price_ngn) {
                        updateProductPrice(p, val);
                      }
                    }}
                    className="w-28 rounded-xl border border-[#dfd2be] bg-white px-3 py-1.5 text-sm font-semibold"
                  />
                  <span className="text-[11px] text-[#7c6a5b]">₦ (auto-saves)</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === "settings" && (
        <form
          onSubmit={saveBusinessSettings}
          className="max-w-3xl rounded-3xl border border-[#e4d8c4] bg-white p-6 shadow-sm space-y-4"
        >
          <h2 className="font-serif-display text-xl font-bold text-[#1F1610]">
            CEO Profile, Invoice Bank Account &amp; Tax Defaults
          </h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Business Name
              </label>
              <input
                type="text"
                value={settings.business_name}
                onChange={(e) =>
                  setSettings({ ...settings, business_name: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                CEO Name
              </label>
              <input
                type="text"
                value={settings.ceo_name}
                onChange={(e) =>
                  setSettings({ ...settings, ceo_name: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4a3b30]">
              CEO Portrait Image URL / Path (displayed on About &amp; Home pages)
            </label>
            <input
              type="text"
              value={settings.ceo_image_url}
              onChange={(e) =>
                setSettings({ ...settings, ceo_image_url: e.target.value })
              }
              className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#4a3b30]">
              CEO Bio
            </label>
            <textarea
              rows={3}
              value={settings.ceo_bio}
              onChange={(e) => setSettings({ ...settings, ceo_bio: e.target.value })}
              className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-3 border-t border-[#f2eadc] pt-4">
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Bank Name (for Invoices)
              </label>
              <input
                type="text"
                value={settings.bank_name}
                onChange={(e) =>
                  setSettings({ ...settings, bank_name: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Account Name
              </label>
              <input
                type="text"
                value={settings.account_name}
                onChange={(e) =>
                  setSettings({ ...settings, account_name: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#4a3b30]">
                Account Number
              </label>
              <input
                type="text"
                value={settings.account_number}
                onChange={(e) =>
                  setSettings({ ...settings, account_number: e.target.value })
                }
                className="mt-1 w-full rounded-xl border border-[#dfd2be] bg-[#FDFBF7] px-3 py-2 text-sm"
              />
            </div>
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 rounded-full bg-[#155724] px-6 py-3 text-sm font-semibold text-white hover:bg-[#0e3d19]"
          >
            <Save className="h-4 w-4" />
            Save All Settings
          </button>
        </form>
      )}
    </AdminShell>
  );
}
