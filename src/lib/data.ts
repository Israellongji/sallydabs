import {
  DEFAULT_GALLERY,
  DEFAULT_NEWS,
  DEFAULT_PRODUCTS,
  DEFAULT_SETTINGS,
} from "./defaults";
import { createServerSupabaseClient } from "./supabase/server";
import type {
  BusinessSettings,
  GalleryItem,
  NewsPost,
  Product,
} from "@/types/database";

export async function getPublicProducts(): Promise<Product[]> {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return DEFAULT_PRODUCTS;
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("is_active", true)
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return DEFAULT_PRODUCTS;
    return data as Product[];
  } catch {
    return DEFAULT_PRODUCTS;
  }
}

export async function getPublicNews(): Promise<NewsPost[]> {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return DEFAULT_NEWS;
    const { data, error } = await supabase
      .from("news_posts")
      .select("*")
      .eq("published", true)
      .order("published_at", { ascending: false });
    if (error || !data || data.length === 0) return DEFAULT_NEWS;
    return data as NewsPost[];
  } catch {
    return DEFAULT_NEWS;
  }
}

export async function getPublicGallery(): Promise<GalleryItem[]> {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return DEFAULT_GALLERY;
    const { data, error } = await supabase
      .from("gallery_items")
      .select("*")
      .eq("is_visible", true)
      .order("sort_order", { ascending: true });
    if (error || !data || data.length === 0) return DEFAULT_GALLERY;
    return data as GalleryItem[];
  } catch {
    return DEFAULT_GALLERY;
  }
}

export async function getBusinessSettings(): Promise<BusinessSettings> {
  try {
    const supabase = await createServerSupabaseClient();
    if (!supabase) return DEFAULT_SETTINGS;
    const { data, error } = await supabase
      .from("business_settings")
      .select("*")
      .eq("id", "default")
      .maybeSingle();
    if (error || !data) return DEFAULT_SETTINGS;
    return data as BusinessSettings;
  } catch {
    return DEFAULT_SETTINGS;
  }
}
