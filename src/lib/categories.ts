import { CategoryName, Product } from "@/types/store";

export interface CategoryMeta {
  name: CategoryName;
  siName: string;
  hue: number;
  pastelCard: string;
  pastelBadge: string;
  accentText: string;
  tagline: string;
  siTagline: string;
  bannerImage: string;
}

export const CATEGORIES: Record<CategoryName, CategoryMeta> = {
  "Home & Kitchen": {
    name: "Home & Kitchen",
    siName: "නිවසට සහ මුළුතැන්ගෙයට",
    hue: 28,
    pastelCard:
      "bg-orange-50/80 hover:bg-orange-50 border-orange-200/70 dark:bg-slate-900 dark:border-slate-800",
    pastelBadge: "bg-orange-100 text-orange-800 dark:bg-orange-950 dark:text-orange-300",
    accentText: "text-orange-600 dark:text-orange-400",
    tagline: "Organizers, choppers & smart kitchen helpers",
    siTagline: "වැඩ ලේසි කරන මුළුතැන්ගෙයි සහ ගෙදර උපකරණ",
    bannerImage:
      "https://images.unsplash.com/photo-1556910103-1c02745aae4d?auto=format&fit=crop&w=600&q=80",
  },
  "Beauty & Care": {
    name: "Beauty & Care",
    siName: "රූපලාවන්‍ය සහ සත්කාර",
    hue: 340,
    pastelCard:
      "bg-rose-50/80 hover:bg-rose-50 border-rose-200/70 dark:bg-slate-900 dark:border-slate-800",
    pastelBadge: "bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300",
    accentText: "text-rose-600 dark:text-rose-400",
    tagline: "Skincare rollers, hair stylers & brush sets",
    siTagline: "Hair Dryers, Trimmers සහ රූපලාවන්‍ය කට්ටල",
    bannerImage:
      "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&w=600&q=80",
  },
  "Electronics": {
    name: "Electronics",
    siName: "ඉලෙක්ට්‍රොනික් උපාංග",
    hue: 240,
    pastelCard:
      "bg-indigo-50/80 hover:bg-indigo-50 border-indigo-200/70 dark:bg-slate-900 dark:border-slate-800",
    pastelBadge: "bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300",
    accentText: "text-indigo-600 dark:text-indigo-400",
    tagline: "Wireless earbuds, watches, lamps & power",
    siTagline: "Earbuds, Smart Watches, Lamps සහ Chargers",
    bannerImage: "/images/cat-electronics.jpg",
  },
  "Baby & Kids": {
    name: "Baby & Kids",
    siName: "දරුවන්ගේ ලෝකය",
    hue: 195,
    pastelCard:
      "bg-sky-50/80 hover:bg-sky-50 border-sky-200/70 dark:bg-slate-900 dark:border-slate-800",
    pastelBadge: "bg-sky-100 text-sky-800 dark:bg-sky-950 dark:text-sky-300",
    accentText: "text-sky-600 dark:text-sky-400",
    tagline: "LCD tablets, lunch bags, bath & cute gifts",
    siTagline: "පොඩ්ඩන්ට ආස හිතෙන තෑගි සහ පාසල් උපකරණ",
    bannerImage:
      "https://images.unsplash.com/photo-1515488042361-ee00e0ddd4e4?auto=format&fit=crop&w=600&q=80",
  },
  "Tools & Auto": {
    name: "Tools & Auto",
    siName: "වාහන සහ උපකරණ",
    hue: 42,
    pastelCard:
      "bg-amber-50/80 hover:bg-amber-50 border-amber-200/70 dark:bg-slate-900 dark:border-slate-800",
    pastelBadge: "bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300",
    accentText: "text-amber-700 dark:text-amber-400",
    tagline: "Socket wrench kits, bike mounts & car care",
    siTagline: "ටූල් සෙට්, බයික්/කාර් අමතර උපාංග",
    bannerImage:
      "https://images.unsplash.com/photo-1530124566582-a618bc2615dc?auto=format&fit=crop&w=600&q=80",
  },
  "Travel & More": {
    name: "Travel & More",
    siName: "ගමන් බිමන් සහ තවත් දේ",
    hue: 155,
    pastelCard:
      "bg-emerald-50/80 hover:bg-emerald-50 border-emerald-200/70 dark:bg-slate-900 dark:border-slate-800",
    pastelBadge: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300",
    accentText: "text-emerald-600 dark:text-emerald-400",
    tagline: "Backpacks, rainwear, umbrellas & outdoor",
    siTagline: "බෑග්, කුඩ, වැහි කබා සහ ගමන් උපකරණ",
    bannerImage:
      "https://images.unsplash.com/photo-1553062407-98eeb64c6a62?auto=format&fit=crop&w=600&q=80",
  },
};

export const CATEGORY_LIST: CategoryName[] = [
  "Home & Kitchen",
  "Beauty & Care",
  "Electronics",
  "Baby & Kids",
  "Tools & Auto",
  "Travel & More",
];

export function formatLKR(amount: number): string {
  return "Rs. " + Math.round(amount).toLocaleString("en-LK");
}

/**
 * Safely formats a Sri Lankan or international WhatsApp number and builds a valid WhatsApp URL.
 * - Converts local 10-digit Sri Lankan numbers starting with 0 (e.g. 0771234567 -> 94771234567).
 * - If no store phone number is configured yet, uses api.whatsapp.com/send?text=... so WhatsApp never shows "Invalid phone number".
 */
export function buildWhatsAppUrl(
  rawPhone: string | undefined,
  message: string
): string {
  let digits = (rawPhone || "").replace(/[^\d]/g, "");
  if (digits.length === 10 && digits.startsWith("0")) {
    digits = "94" + digits.slice(1);
  } else if (digits.length === 9 && digits.startsWith("7")) {
    digits = "94" + digits;
  }

  const encoded = encodeURIComponent(message);
  if (digits.length >= 10) {
    return `https://wa.me/${digits}?text=${encoded}`;
  }
  return `https://api.whatsapp.com/send?text=${encoded}`;
}

/**
 * True when the product has a real uploaded/custom photo instead of a stock placeholder.
 */
export function hasCustomProductPhoto(product: Product): boolean {
  const url = (product.imageUrl || "").trim().toLowerCase();
  if (!url) return false;
  if (url.includes("images.unsplash.com")) return false;
  return true;
}

/**
 * Determines whether a product is visible on the public storefront:
 * - Explicitly hidden (`hidden === true`) -> hidden
 * - Explicitly shown (`hidden === false`) -> visible
 * - Unedited default (`hidden === undefined`) -> visible only when it has a custom uploaded photo
 */
export function isStorefrontVisible(product: Product): boolean {
  if (product.hidden === true) return false;
  if (product.hidden === false) return true;
  return hasCustomProductPhoto(product);
}
