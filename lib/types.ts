export type MenuDish = {
  id: string;
  name: string;
  description: string | null;
  price: number;
  imageUrl: string | null;
  isVeg: boolean;
  available: boolean;
  prepMinutes: number;
  categoryId: string;
};

export type MenuCategory = {
  id: string;
  name: string;
  sort: number;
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

export type OrderView = {
  id: string;
  code: string;
  status:
    | "PLACED"
    | "PREPARING"
    | "READY"
    | "PICKED_UP"
    | "CANCELLED";
  pickupAt: string;
  note: string | null;
  total: number;
  createdAt: string;
  items: OrderItemView[];
  studentName?: string;
  rollNo?: string;
};
