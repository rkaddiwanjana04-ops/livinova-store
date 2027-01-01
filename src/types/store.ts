export type CategoryName =
  | "Home & Kitchen"
  | "Beauty & Care"
  | "Baby & Kids"
  | "Electronics"
  | "Tools & Auto"
  | "Travel & More";

export interface Product {
  id: string;
  code: string;
  name: string;
  price: number;
  originalPrice?: number | null;
  category: CategoryName;
  featured: boolean;
  iconKey: string;
  imageUrl?: string;
  inStock: boolean;
  hidden?: boolean;
  badge?: string;
  description?: string;
  createdAt?: string;
}

export interface CartItem {
  product: Product;
  quantity: number;
}

export type OrderStatus =
  | "pending"
  | "confirmed"
  | "dispatched"
  | "delivered"
  | "cancelled";

export interface OrderItem {
  code: string;
  name: string;
  price: number;
  quantity: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customerName: string;
  customerPhone: string;
  customerAddress: string;
  customerNotes?: string;
  items: OrderItem[];
  totalAmount: number;
  status: OrderStatus;
  createdAt: string;
}

export interface StoreSettings {
  whatsappNumber: string;
  announcementText: string;
  deliveryNotice: string;
  freeDeliveryThreshold: number;
}
