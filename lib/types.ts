export type OrderStatus =
  | "PENDING"
  | "ACCEPTED"
  | "PREPARING"
  | "READY"
  | "COMPLETED"
  | "REJECTED"
  | "CANCELLED";

export type MenuDish = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  isVeg: boolean;
  available: boolean;
  prepMinutes: number;
  isSpecial: boolean;
  isPopular: boolean;
  isRecommended: boolean;
  tags: string[];
  stock: number | null;
  categoryId: string;
  categoryName: string;
};

export type MenuCategory = {
  id: string;
  name: string;
  slug: string;
  description: string | null;
  imageUrl: string | null;
  sort: number;
  active: boolean;
  dishes: MenuDish[];
};

export type OrderItemView = {
  id: string;
  dishId: string;
  name: string;
  price: number;
  qty: number;
  imageUrl: string | null;
  isVeg: boolean;
  available: boolean;
};

export type OrderEventView = {
  id: string;
  fromStatus: OrderStatus | null;
  toStatus: OrderStatus;
  note: string | null;
  createdAt: string;
};

export type OrderView = {
  id: string;
  code: string;
  status: OrderStatus;
  pickupAt: string;
  note: string | null;
  total: number;
  createdAt: string;
  updatedAt: string;
  items: OrderItemView[];
  events?: OrderEventView[];
  studentName?: string;
  rollNo?: string;
};

export type AdminStats = {
  orderCount: number;
  revenue: number;
  itemCount: number;
  topDishes: Array<{ name: string; qty: number }>;
  active: number;
  completed: number;
  rejected: number;
  averageOrder: number;
  byStatus: Record<OrderStatus, number>;
};

export type NotificationView = {
  id: string;
  title: string;
  body: string;
  url: string | null;
  orderId: string | null;
  readAt: string | null;
  createdAt: string;
};

export type PushTokenSummary = {
  total: number;
  android: number;
  configured: boolean;
};

export type ReportDay = {
  key: string;
  label: string;
  orders: number;
  revenue: number;
};

export type ReportData = {
  days: number;
  orderCount: number;
  revenue: number;
  completedCount: number;
  rejectedCount: number;
  averageOrder: number;
  topDishes: Array<{ name: string; qty: number; revenue: number }>;
  daily: ReportDay[];
};

export type CanteenSettings = {
  acceptingOrders: boolean;
  openTime: string;
  closeTime: string;
  pickupNote: string;
  supportPhone: string;
};
