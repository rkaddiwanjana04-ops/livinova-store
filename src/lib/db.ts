import fs from "fs";
import path from "path";
import seedProductsJson from "@/data/seed-products.json";
import {
  CategoryName,
  Order,
  OrderStatus,
  Product,
  StoreSettings,
} from "@/types/store";
import { getSupabaseAdmin, isSupabaseConfigured } from "@/lib/supabase";

interface LocalDB {
  products: Product[];
  orders: Order[];
  settings: StoreSettings;
}

const DEFAULT_SETTINGS: StoreSettings = {
  whatsappNumber: process.env.NEXT_PUBLIC_WHATSAPP_NUMBER || "",
  announcementText:
    "🇱🇰 Islandwide Delivery Across Sri Lanka • Fast WhatsApp Checkout • Cash on Delivery Available",
  deliveryNotice:
    "Delivery charge & stock availability are confirmed swiftly on WhatsApp.",
  freeDeliveryThreshold: 5000,
};

const SEED_PRODUCTS: Product[] = (seedProductsJson as Product[]).map((p) => ({
  ...p,
  inStock: p.inStock ?? true,
}));

const LOCAL_DB_PATH = path.join(process.cwd(), "src", "data", "local-db.json");

let memoryFallbackDB: LocalDB | null = null;

function readLocalDB(): LocalDB {
  if (memoryFallbackDB) return memoryFallbackDB;
  try {
    if (fs.existsSync(LOCAL_DB_PATH)) {
      const raw = fs.readFileSync(LOCAL_DB_PATH, "utf8");
      const parsed = JSON.parse(raw) as Partial<LocalDB>;
      return {
        products:
          Array.isArray(parsed.products) && parsed.products.length > 0
            ? parsed.products
            : [...SEED_PRODUCTS],
        orders: Array.isArray(parsed.orders) ? parsed.orders : [],
        settings: { ...DEFAULT_SETTINGS, ...(parsed.settings || {}) },
      };
    }
  } catch {
    // Ignore filesystem errors on serverless read-only environments
  }
  const initial: LocalDB = {
    products: [...SEED_PRODUCTS],
    orders: [],
    settings: { ...DEFAULT_SETTINGS },
  };
  return initial;
}

function writeLocalDB(db: LocalDB): void {
  memoryFallbackDB = db;
  try {
    fs.mkdirSync(path.dirname(LOCAL_DB_PATH), { recursive: true });
    fs.writeFileSync(LOCAL_DB_PATH, JSON.stringify(db, null, 2), "utf8");
  } catch {
    // Serverless environments without writable disk stay in memory unless Supabase is set
  }
}

const HIDDEN_PREFIX = "__HIDDEN__:";
const VISIBLE_PREFIX = "__VISIBLE__:";

function decodeBadgeAndVisibility(raw: unknown): {
  badge: string;
  hidden?: boolean;
} {
  const str = raw ? String(raw) : "";
  if (str.startsWith(HIDDEN_PREFIX)) {
    return { badge: str.slice(HIDDEN_PREFIX.length), hidden: true };
  }
  if (str.startsWith(VISIBLE_PREFIX)) {
    return { badge: str.slice(VISIBLE_PREFIX.length), hidden: false };
  }
  return { badge: str, hidden: undefined };
}

function encodeBadgeWithVisibility(
  badge: string | undefined,
  hidden: boolean | undefined
): string {
  const clean = (badge || "")
    .replace(/^__HIDDEN__:/, "")
    .replace(/^__VISIBLE__:/, "");
  if (hidden === true) return `${HIDDEN_PREFIX}${clean}`;
  if (hidden === false) return `${VISIBLE_PREFIX}${clean}`;
  return clean;
}

function mapRowToProduct(row: Record<string, unknown>): Product {
  const { badge, hidden } = decodeBadgeAndVisibility(row.badge);
  return {
    id: String(row.id || row.code),
    code: String(row.code),
    name: String(row.name),
    price: Number(row.price) || 0,
    originalPrice:
      row.original_price !== null && row.original_price !== undefined
        ? Number(row.original_price)
        : null,
    category: (row.category as CategoryName) || "Home & Kitchen",
    featured: Boolean(row.featured),
    iconKey: String(row.icon_key || "sparkles"),
    imageUrl: row.image_url ? String(row.image_url) : "",
    inStock: row.in_stock !== undefined ? Boolean(row.in_stock) : true,
    hidden,
    badge,
    description: row.description ? String(row.description) : "",
    createdAt: row.created_at ? String(row.created_at) : undefined,
  };
}

function mapProductToRow(product: Product) {
  return {
    id: product.id || product.code,
    code: product.code,
    name: product.name,
    price: Math.round(Number(product.price) || 0),
    original_price: product.originalPrice
      ? Math.round(Number(product.originalPrice))
      : null,
    category: product.category,
    featured: Boolean(product.featured),
    icon_key: product.iconKey || "sparkles",
    image_url: product.imageUrl || "",
    in_stock: product.inStock ?? true,
    badge: encodeBadgeWithVisibility(product.badge, product.hidden),
    description: product.description || "",
  };
}

export async function getAllProducts(): Promise<Product[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("products")
      .select("*")
      .order("featured", { ascending: false })
      .order("created_at", { ascending: false });

    if (!error && data && data.length > 0) {
      return data.map(mapRowToProduct);
    }
    if (!error && data && data.length === 0) {
      // Auto-return seed catalog until seeded so storefront is never empty
      return SEED_PRODUCTS;
    }
  }
  const db = readLocalDB();
  return db.products;
}

export async function createOrUpdateProduct(product: Product): Promise<Product> {
  const cleanCode = product.code.trim() || `P${Date.now().toString().slice(-5)}`;
  const normalized: Product = {
    ...product,
    id: product.id || cleanCode,
    code: cleanCode,
    name: product.name.trim(),
    price: Math.max(0, Math.round(Number(product.price) || 0)),
    originalPrice: product.originalPrice
      ? Math.max(0, Math.round(Number(product.originalPrice)))
      : null,
    inStock: product.inStock ?? true,
    featured: Boolean(product.featured),
    iconKey: product.iconKey || "sparkles",
    imageUrl: product.imageUrl || "",
    badge: product.badge || (product.featured ? "Top Pick" : ""),
    description: product.description || "",
  };

  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("products")
      .upsert(mapProductToRow(normalized), { onConflict: "id" })
      .select("*")
      .single();

    if (error) {
      throw new Error(`Supabase product save failed: ${error.message}`);
    }
    return mapRowToProduct(data);
  }

  const db = readLocalDB();
  const idx = db.products.findIndex(
    (p) => p.id === normalized.id || p.code === normalized.code
  );
  if (idx >= 0) {
    db.products[idx] = normalized;
  } else {
    db.products.unshift(normalized);
  }
  writeLocalDB(db);
  return normalized;
}

export async function deleteProductById(id: string): Promise<void> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from("products").delete().eq("id", id);
    if (error) {
      throw new Error(`Supabase delete failed: ${error.message}`);
    }
    return;
  }

  const db = readLocalDB();
  db.products = db.products.filter((p) => p.id !== id && p.code !== id);
  writeLocalDB(db);
}

export async function seedCatalogToDatabase(): Promise<{
  count: number;
  mode: "supabase" | "local";
}> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const rows = SEED_PRODUCTS.map(mapProductToRow);
    // Insert in chunks of 100
    for (let i = 0; i < rows.length; i += 100) {
      const chunk = rows.slice(i, i + 100);
      const { error } = await sb
        .from("products")
        .upsert(chunk, { onConflict: "id" });
      if (error) {
        throw new Error(`Supabase seed failed: ${error.message}`);
      }
    }
    return { count: rows.length, mode: "supabase" };
  }

  const db = readLocalDB();
  db.products = [...SEED_PRODUCTS];
  writeLocalDB(db);
  return { count: SEED_PRODUCTS.length, mode: "local" };
}

export async function getAllOrders(): Promise<Order[]> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("orders")
      .select("*")
      .order("created_at", { ascending: false });

    if (!error && data) {
      return data.map((row) => ({
        id: String(row.id),
        orderNumber: String(row.order_number),
        customerName: String(row.customer_name),
        customerPhone: String(row.customer_phone),
        customerAddress: String(row.customer_address),
        customerNotes: row.customer_notes ? String(row.customer_notes) : "",
        items: Array.isArray(row.items) ? row.items : [],
        totalAmount: Number(row.total_amount) || 0,
        status: (row.status as OrderStatus) || "pending",
        createdAt: String(row.created_at),
      }));
    }
  }

  const db = readLocalDB();
  return db.orders;
}

export async function createOrder(
  input: Omit<Order, "id" | "orderNumber" | "status" | "createdAt">
): Promise<Order> {
  const orderNumber =
    "LV-" +
    Math.floor(100000 + Math.random() * 900000).toString();
  const createdAt = new Date().toISOString();

  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("orders")
      .insert({
        order_number: orderNumber,
        customer_name: input.customerName,
        customer_phone: input.customerPhone,
        customer_address: input.customerAddress,
        customer_notes: input.customerNotes || "",
        items: input.items,
        total_amount: Math.round(input.totalAmount),
        status: "pending",
      })
      .select("*")
      .single();

    if (!error && data) {
      return {
        id: String(data.id),
        orderNumber: String(data.order_number),
        customerName: String(data.customer_name),
        customerPhone: String(data.customer_phone),
        customerAddress: String(data.customer_address),
        customerNotes: data.customer_notes ? String(data.customer_notes) : "",
        items: Array.isArray(data.items) ? data.items : [],
        totalAmount: Number(data.total_amount) || 0,
        status: (data.status as OrderStatus) || "pending",
        createdAt: String(data.created_at),
      };
    }
  }

  const db = readLocalDB();
  const newOrder: Order = {
    id: crypto.randomUUID(),
    orderNumber,
    customerName: input.customerName,
    customerPhone: input.customerPhone,
    customerAddress: input.customerAddress,
    customerNotes: input.customerNotes || "",
    items: input.items,
    totalAmount: Math.round(input.totalAmount),
    status: "pending",
    createdAt,
  };
  db.orders.unshift(newOrder);
  writeLocalDB(db);
  return newOrder;
}

export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<void> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb
      .from("orders")
      .update({ status })
      .eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }

  const db = readLocalDB();
  const target = db.orders.find((o) => o.id === id);
  if (target) {
    target.status = status;
    writeLocalDB(db);
  }
}

export async function deleteOrderById(id: string): Promise<void> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from("orders").delete().eq("id", id);
    if (error) throw new Error(error.message);
    return;
  }

  const db = readLocalDB();
  db.orders = db.orders.filter((o) => o.id !== id);
  writeLocalDB(db);
}

export async function getStoreSettings(): Promise<
  StoreSettings & { storageMode: "supabase" | "local" }
> {
  const sb = getSupabaseAdmin();
  if (sb) {
    const { data, error } = await sb
      .from("store_settings")
      .select("*")
      .eq("id", "default")
      .maybeSingle();

    if (!error && data) {
      return {
        whatsappNumber:
          String(data.whatsapp_number || "") ||
          DEFAULT_SETTINGS.whatsappNumber,
        announcementText:
          String(data.announcement_text || "") ||
          DEFAULT_SETTINGS.announcementText,
        deliveryNotice:
          String(data.delivery_notice || "") || DEFAULT_SETTINGS.deliveryNotice,
        freeDeliveryThreshold:
          Number(data.free_delivery_threshold) ||
          DEFAULT_SETTINGS.freeDeliveryThreshold,
        storageMode: "supabase",
      };
    }
    return {
      ...DEFAULT_SETTINGS,
      storageMode: isSupabaseConfigured() ? "supabase" : "local",
    };
  }

  const db = readLocalDB();
  return {
    ...db.settings,
    storageMode: "local",
  };
}

export async function saveStoreSettings(
  settings: StoreSettings
): Promise<StoreSettings> {
  const cleaned: StoreSettings = {
    whatsappNumber: settings.whatsappNumber.replace(/[^\d]/g, ""),
    announcementText: settings.announcementText.trim(),
    deliveryNotice: settings.deliveryNotice.trim(),
    freeDeliveryThreshold: Math.max(
      0,
      Math.round(Number(settings.freeDeliveryThreshold) || 0)
    ),
  };

  const sb = getSupabaseAdmin();
  if (sb) {
    const { error } = await sb.from("store_settings").upsert(
      {
        id: "default",
        whatsapp_number: cleaned.whatsappNumber,
        announcement_text: cleaned.announcementText,
        delivery_notice: cleaned.deliveryNotice,
        free_delivery_threshold: cleaned.freeDeliveryThreshold,
        updated_at: new Date().toISOString(),
      },
      { onConflict: "id" }
    );
    if (error) throw new Error(error.message);
    return cleaned;
  }

  const db = readLocalDB();
  db.settings = cleaned;
  writeLocalDB(db);
  return cleaned;
}
