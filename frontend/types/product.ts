import type { Category } from "./category";

export interface Product {
  id: number;

  name: string;

  description: string;

  price: number;

  stock: number;

  imageUrl: string;

  isFeatured: boolean;

  isOnSale: boolean;

  /** Descuento vigente (0 si no está en oferta). Lo calcula la API de la tienda. */
  discountPercent?: number;

  /** Precio con descuento aplicado. */
  finalPrice?: number;

  category: Category;
}
