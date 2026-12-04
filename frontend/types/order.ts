export type OrderStatus = "pending" | "completed" | "cancelled";

export interface OrderItem {
  id: number;
  productName: string;
  colorName: string | null;
  configurationSnapshot: { option: string; value: string }[] | null;
  quantity: number;
  unitPrice: string | number;
  subtotal: string | number;
}

export interface OrderCustomer {
  id: number;
  name: string;
  phone: string | null;
  email: string | null;
  address: string | null;
}

export interface Order {
  id: number;
  status: OrderStatus;
  total: string | number;
  createdAt: string;
  customer: OrderCustomer | null;
  items: OrderItem[];
}
